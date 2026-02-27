import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../Features/Auth/LoginPage';

/**
 * This test suite validates:
 * - The Login form renders correctly (inputs + button).
 * - Client-side validation for email/password shows proper messages.
 * - Password complexity rules (length, uppercase, lowercase, number, special char).
 *
 * We mock the auth store so tests don’t call real state or network.
 * We wrap in MemoryRouter so the component can use react-router APIs if needed.
 */

// ----------------------
// Mocks
// ----------------------

/**
 * Mock the auth store hook used by LoginPage (Zustand or similar).
 * We return a store shape that exposes a `login` function.
 *
 * Here, `loginMock` returns a role based on the email (admin vs guest)
 * ONLY to illustrate behavior branching. Your LoginPage might not depend on
 * role yet, but this keeps a realistic interface.
 */
vi.mock('../Features/Auth/useAuthStore', () => {
  const loginMock = vi.fn((email, _password) => ({
    role: email?.toLowerCase() === 'admin' ? 'admin' : 'guest',
  }));

  // Emulate a Zustand-like selector: useAuthStore(selector) gives only what is selected
  return {
    useAuthStore: (selector) => selector({ login: loginMock }),
  };
});

// ----------------------
// Test cleanup
// ----------------------

/**
 * Cleanup the DOM after each test and clear all mock call history.
 * This ensures each test runs in isolation with a clean slate.
 */
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// ----------------------
//  Helper renderer
// ----------------------

/**
 * Helper to render a component with a Router context.
 * MemoryRouter lets you test components that use routing without a real browser.
 *
 * Usage: renderWithRouter(<LoginPage />)
 */
const renderWithRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

// ----------------------
// Tests
// ----------------------

describe('LoginPage', () => {
  it('renders login form', () => {
    renderWithRouter(<LoginPage />);

    // The placeholders should match your input props in LoginPage
    expect(screen.getByPlaceholderText(/enter your email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter password/i)).toBeInTheDocument();
    // The sign-in button should be present
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows error for empty email', () => {
    renderWithRouter(<LoginPage />);

    // Fill only password
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'Password@123' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // Expect client-side validation message for missing email
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
  });

  it('shows error for empty password', () => {
    renderWithRouter(<LoginPage />);

    // Fill only email
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // Expect client-side validation message for missing password
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('shows error for weak password', () => {
    renderWithRouter(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });
    // Too short
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // Expect a message that reflects your length rule (e.g., 8–32)
    expect(screen.getByText(/password must be 8-32 characters/i)).toBeInTheDocument();
  });

  it('shows error for password missing uppercase', () => {
    renderWithRouter(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'password@123' }, // no uppercase
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // Expect your specific rule text; ensure LoginPage uses similar copy
    expect(screen.getByText(/uppercase/i)).toBeInTheDocument();
  });

  it('shows error for password missing lowercase', () => {
    renderWithRouter(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'PASSWORD@123' }, // no lowercase
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/lowercase/i)).toBeInTheDocument();
  });

  it('shows error for password missing number', () => {
    renderWithRouter(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'Password@' }, // no digit
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/number/i)).toBeInTheDocument();
  });

  it('shows error for password missing special character', () => {
    renderWithRouter(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: 'Password123' }, // no special character
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/special character/i)).toBeInTheDocument();
  });
});
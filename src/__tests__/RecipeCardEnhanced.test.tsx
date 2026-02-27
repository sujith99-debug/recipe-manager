// tests/RecipeCardEnhanced.test.tsx
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, render, cleanup } from '@testing-library/react';
import RecipeCardEnhanced from '../components/Card/RecipeCardEnhanced';
import { MemoryRouter, MemoryRouterProps } from 'react-router-dom';

/**
 * NOTE: If you haven't already, add a global setup file that imports jest-dom:
 *   // tests/setup.ts
 *   import '@testing-library/jest-dom';
 *
 * And in your vite.config.ts:
 *   test: { environment: 'jsdom', setupFiles: './tests/setup.ts' }
 */

// ----------------------
// 🔧 Mocks
// ----------------------

// Mock auth store to control the presence of a user
vi.mock('../Features/Auth/useAuthStore', () => {
  let currentUser: any = null; // default: unauthenticated
  return {
    // Zustand-like selector mock
    useAuthStore: (selector: any) => selector({ user: currentUser }),
    // test helper for setting the user
    __setUser: (u: any) => {
      currentUser = u;
    },
  };
});

// Mock favorites hook: keep a Set so repeated toggles behave realistically
vi.mock('../hooks/useFavorites', () => {
  const favorites = new Set<string>();
  return {
    useFavorites: (_userId: string) => ({
      favorites: Array.from(favorites),
      toggleFavorite: vi.fn((id: string) => {
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
      }),
    }),
  };
});

// Pull the helper from the mocked module to use in tests
const { __setUser } = vi.mocked(
  await vi.importMock('../Features/Auth/useAuthStore')
) as unknown as { __setUser: (u: any) => void };

// ----------------------
// 🧪 Utilities
// ----------------------

/**
 * Render helper that wraps UI in a MemoryRouter
 * and accepts router options like initialEntries.
 */
function renderWithRouter(
  ui: React.ReactElement,
  options?: { router?: Omit<MemoryRouterProps, 'children'> }
) {
  const { router } = options || {};
  return render(<MemoryRouter {...router}>{ui}</MemoryRouter>);
}

// Clean DOM and mock calls after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// ----------------------
// ✅ Tests
// ----------------------

describe('RecipeCardEnhanced', () => {
  // Minimal recipe stub that exercises the UI
  const recipe = {
    id: 'r1',
    slug: 'pasta',
    title: 'Pasta',
    description: 'Yummy',
    coverImage: '',
    difficulty: 'easy',
    prepMinutes: 5,
    cookMinutes: 10,
    servings: 2,
    rating: 4.5,
    categories: ['main'],
  };


  it('navigates to the recipe details when clicking the card link', () => {
    __setUser({ id: 'u1', role: 'user' });

    renderWithRouter(<RecipeCardEnhanced recipe={recipe} />, {
      router: { initialEntries: ['/'] },
    });

    // The outer card is a <Link>, typically the title is inside
    const cardLink = screen.getByRole('link', { name: /pasta/i });
    expect(cardLink).toHaveAttribute('href', '/recipe/pasta');
  });
});
/**
 * LoginPage Component
 * 
 * Authentication login interface with:
 * - Email-based credential input
 * - Admin/Guest role selection
 * - Form validation
 * - Error handling and display
 * - Loading state indication
 * - Redirect after successful login
 * - Persistent user ID generation based on email
 * 
 * User Types:
 * - Admin: email "admin" (persistence: admin_adminemail)
 * - Guest: any other email (persistence: guest_useremail)
 * 
 * Features:
 * - Form validation (email and password required)
 * - Error messaging
 * - Loading feedback
 * - Redirect to home or intended page after login
 * - Responsive design
 * 
 * @component
 * @returns {JSX.Element} Login form with role selection
 */
import React, { useState, useCallback } from 'react';
import '../../styles/LoginPage.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './useAuthStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Toggle for password visibility
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const login = useAuthStore(s => s.login);
  const navigate = useNavigate();
  const loc = useLocation();

  /**
   * Handle login form submission
   * Validates input, calls login, and redirects on success
   * Admin role if email is "admin", otherwise guest
   */
  const submit = useCallback((e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Strict email validation
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Email is required');
      setIsLoading(false);
      return;
    }
    if (trimmedEmail.length > 50) {
      setError('Email must be under 50 characters');
      setIsLoading(false);
      return;
    }
    // Only allow letters, numbers, @, and dot in email
    // Format: local@domain.tld, no special chars except dot and @
    const emailRegex = /^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)*@[A-Za-z0-9]+(\.[A-Za-z0-9]+)+$/;
    
    if (!emailRegex.test(trimmedEmail)) {
      setError('Email must start with a letter');
      setIsLoading(false);
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError('Email can only contain letters, numbers, dots, and must be valid');
      setIsLoading(false);
      return;
    }
    // Strict password validation
    // 8-32 chars, at least 1 upper, 1 lower, 1 number, 1 special
    if (!password) {
      setError('Password is required');
      setIsLoading(false);
      return;
    }
    if (password.length < 8 || password.length > 32) {
      setError('Password must be 8-32 characters');
      setIsLoading(false);
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter');
      setIsLoading(false);
      return;
    }
    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter');
      setIsLoading(false);
      return;
    }
    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number');
      setIsLoading(false);
      return;
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      setError('Password must contain at least one special character');
      setIsLoading(false);
      return;
    }
    try {
      // You may want to update this to use password for authentication
      const user = login(email, password);
      const dest = loc.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/');
      setTimeout(() => {
        navigate(dest, { replace: true });
      }, 300);
    } catch (err) {
      setError(err.message || 'Sign in failed');
      setIsLoading(false);
    }
  }, [email, password, login, navigate, loc.state?.from?.pathname]);

  return (
    <div className="login-page">
      {/* Animated background blobs */}
      <div className="login-bg-blob top-blob" />
      <div className="login-bg-blob bottom-blob" />
      <form className="login-card" onSubmit={submit}>
        <div className="login-header">
          <div className="login-logo">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="28" cy="28" r="28" fill="#E3F0FF"/>
              <path d="M28 14L38 38H18L28 14Z" fill="#8b5cf6"/>
              <circle cx="28" cy="28" r="7" fill="#fff"/>
              <circle cx="28" cy="28" r="4" fill="#8b5cf6"/>
            </svg>
          </div>
          <div className="login-title">RecipeBox</div>
          <div className="login-subtitle">Food at your doorstep</div>
        </div>
        <div className="login-desc">Sign in with Email and Password</div>
        {error && (
          <div className="login-error">
            <span role="img" aria-label="error">⚠️</span> {error}
          </div>
        )}
        {/* <div className="login-credentials-box">
          <div className="login-credentials-title">Admin Credentials:</div>
          <div>Email: admin@recipebox.com</div>
          <div>Password: admin@123</div>
          <div className="login-credentials-guest">Or use any email/password as guest</div>
        </div> */}

        {/* Email Field */}
        <div className="form-group" style={{ marginBottom: 18 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#b8b8d1', fontSize: 18 }}>
              <svg width="20" height="20" fill="none" stroke="#b8b8d1" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16v16H4z" fill="#fff"/><path d="M4 4l8 8 8-8" stroke="#b8b8d1" strokeWidth="2"/></svg>
            </span>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                // Only allow a-z, A-Z, 0-9, dot, and @
                const filtered = e.target.value.replace(/[^a-zA-Z0-9.@]/g, '');
                setEmail(filtered);
              }}
              disabled={isLoading}
              className="login-input"
              style={{ paddingLeft: 40 }}
            />
          </div>
        </div>
        {/* Password Field */}
        <div className="form-group" style={{ marginBottom: 24 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#b8b8d1', fontSize: 18 }}>
              <svg width="20" height="20" fill="none" stroke="#b8b8d1" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2" fill="#fff"/><path d="M7 11V7a5 5 0 0110 0v4" stroke="#b8b8d1" strokeWidth="2"/></svg>
            </span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className="login-input"
              style={{ paddingLeft: 40, paddingRight: 40 }}
            />
            {/* Eye icon to toggle password visibility */}
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(v => !v)}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: '#b8b8d1',
                fontSize: 18
              }}
              tabIndex={-1}
            >
              {showPassword ? (
                // Eye-slash icon (password visible)
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b8b8d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.06 10.06 0 0 1 12 20c-5 0-9.27-3.11-11-8 1.64-4.29 5.5-8 11-8 2.13 0 4.13.5 5.94 1.38" />
                  <path d="M1 1l22 22" />
                  <path d="M9.53 9.53A3.5 3.5 0 0 0 12 15.5c1.93 0 3.5-1.57 3.5-3.5 0-.47-.09-.92-.24-1.33" />
                </svg>
              ) : (
                // Eye icon (password hidden)
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b8b8d1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <ellipse cx="12" cy="12" rx="10" ry="6" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="login-btn"
          style={{ background: '#2196F3', color: '#fff', fontWeight: 600, fontSize: 18, borderRadius: 8, padding: '14px 0', marginBottom: 0 }}
        >
          {isLoading ? (
            <>
              <span className="spinner">⟳</span> Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </div>
  );
}

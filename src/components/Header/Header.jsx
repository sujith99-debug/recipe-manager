/**
 * Header Component
 * 
 * Main application header with:
 * - Brand logo and navigation
 * - Mobile hamburger menu toggle
 * - Dark/Light theme switcher
 * - User authentication menu (login/logout)
 * - User profile display when logged in
 * - Responsive design for all screen sizes
 * - Accessibility features (ARIA labels, proper roles)
 * 
 * Features:
 * - Click-outside detection for profile menu
 * - Theme persistence via localStorage
 * - Mobile-first responsive layout
 * - Profile menu with logout option
 * - Role-based display (admin/user)
 * 
 * @component
 * @returns {JSX.Element} Application header with navigation and auth
 */
// Header.jsx
import React, { useEffect, useState, useRef } from 'react';
import '../../styles/Header.css';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../Features/Auth/useAuthStore';
import { useSidebarStore } from '../../Features/Auth/useSidebarStore';
import { useDarkModeStore } from '../../Features/Auth/useDarkModeStore';

export default function Header() {
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useSidebarStore();
  const { isDark, toggleDarkMode, init } = useDarkModeStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  // Initialize dark mode from localStorage on mount
  useEffect(() => {
    init();
  }, [init]);

  /**
   * Close profile menu when clicking outside of it
   * Improves UX by auto-dismissing menu on outside clicks
   */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const headerThemeClass = isDark ? 'header--dark' : 'header--light';

  return (
    <header className={`header ${headerThemeClass}`} role="banner">
      <div className="header-inner">
        {/* Mobile hamburger button */}
        <button
          className="mobile-menu-btn"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar menu"
        >
          <span aria-hidden="true">☰</span>
        </button>

        {/* Brand */}
        <Link to="/" className="brand" aria-label="RecipeBox Home" tabIndex={0} role="link">
          <div className="brand-mark" aria-hidden="true">🍳</div>
          <div className="brand-content">
            <div className="header-title">RecipeBox</div>
          </div>
        </Link>

        {/* Right Actions */}
        <div className="header-actions" role="navigation" aria-label="Header actions">
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="header-btn header-theme-toggle"
            aria-label="Toggle dark mode"
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {/* Admin Dashboard Link */}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="header-btn header-btn-admin"
              title="Admin Dashboard"
            >
              ⚙️ Admin
            </Link>
          )}

          {/* Profile Dropdown */}
          {user ? (
            <div className="profile-dropdown" ref={profileMenuRef}>
              <button
                className="profile-trigger"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                aria-label="Profile menu"
                aria-haspopup="true"
                aria-expanded={showProfileMenu}
              >
                <span className="profile-avatar" aria-label={`User avatar for ${user.name}`}>
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="dropdown-arrow" aria-hidden="true">▼</span>
              </button>

              {showProfileMenu && (
                <div className="profile-menu" role="menu" aria-label="Profile menu">
                  <div className="profile-menu-header">
                    <div className="profile-info">
                      <div className="profile-name">{user.name}</div>
                      <div className="profile-email">{user.email}</div>
                      <div className="profile-role">
                        {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                      </div>
                    </div>
                  </div>
                  <div className="profile-menu-divider" />
                  <button
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="profile-menu-item profile-logout"
                    role="menuitem"
                  >
                    🚪 Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="header-btn header-btn-primary">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
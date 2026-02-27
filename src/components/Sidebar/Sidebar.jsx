// Sidebar.jsx
/**
 * Sidebar Component
 * 
 * Main navigation sidebar with:
 * - Role-based menu options (Admin vs Regular Users vs Guests)
 * - Responsive hamburger menu toggle on mobile
 * - Active link highlighting
 * - Navigation links for:
 *   - Recipes List
 *   - Shopping Page (guest click shows Login modal)
 *   - Admin Dashboard (admin only)
 *   - Create Recipe (admin only)
 *   - Login (guests only)
 * - Smooth open/close animations
 * - Accessibility features (ARIA roles, semantic HTML)
 * 
 * Menu Structure:
 * - Admin: Recipes, Shopping, Admin Dashboard, Create Recipe
 * - Logged-in Users: Recipes, Shopping
 * - Guests: Recipes, Shopping (opens modal), Login
 * 
 * Notes:
 * - For "Shopping" link: if user is NOT logged-in, we intercept the click,
 *   show a Login Required modal, and optionally redirect to login with a 
 *   return path (`state.from: '/shopping'`).
 */

import React, { useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../../styles/Sidebar.css';
import { useAuthStore } from '../../Features/Auth/useAuthStore';
import { useSidebarStore } from '../../Features/Auth/useSidebarStore';
import LoginRequiredModal from '../Modal/LoginRequiredModal'; // <-- Reusable modal component

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  // Auth (to decide whether to show modal or navigate)
  const user = useAuthStore(s => s.user);

  // Sidebar open/close state (Zustand)
  const { isOpen } = useSidebarStore(); // Read the open/closed state

  // ===== Modal state & focus management =====
  const [showLoginModal, setShowLoginModal] = useState(false);
  const shoppingLinkRef = useRef(null); // Restore focus to the link that opened the modal

  /**
   * Menu items for admin users
   * Includes recipe management and admin dashboard
   */
  const adminMenu = [
    { id: 'recipes-list', label: 'Recipes List', icon: '📋', path: '/' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️', path: '/shopping' },
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: '⚙️', path: '/admin' },
    { id: 'create-recipe', label: 'Create Recipe', icon: '➕', path: '/admin/recipes/new' },
  ];
  
  /**
   * Menu items for authenticated users
   * Includes main features but no admin options
   */
  const loggedInMenu = [
    { id: 'recipes-list', label: 'Recipes List', icon: '📋', path: '/' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️', path: '/shopping' },
  ];
  
  /**
   * Menu items for guest users (not logged in)
   * Includes login option and basic navigation
   * Note: "Shopping" opens login modal instead of allowing navigation
   */
  const guestMenu = [
    { id: 'recipes-list', label: 'Recipes List', icon: '📋', path: '/' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️', path: '/shopping' },
    { id: 'login', label: 'Login', icon: '🔑', path: '/login' },
  ];

  // Select menu based on user role
  const menuItems = user?.role === 'admin' ? adminMenu : user ? loggedInMenu : guestMenu;

  /**
   * Intercept click on "Shopping" when user is not logged in.
   * - Prevent navigation
   * - Open a11y-friendly login modal
   * - On confirm, navigate to /login and preserve intent (`state.from`)
   */
  const handleShoppingClick = (e) => {
    if (!user) {
      e.preventDefault();
      setShowLoginModal(true);
    }
    // If logged-in, <Link> will navigate normally
  };

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <nav className="sidebar-nav" aria-label="Main menu">
          <ul className="sidebar-menu">
            {menuItems.map(item => {
              // Active highlighting: '/' exact, others startWith to cover nested routes
              const isActive = item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);

              const isShopping = item.id === 'shopping'; // identify special behavior

              return (
                <li key={item.id}>
                  <Link
                    // For Shopping, capture a ref to restore focus after closing modal
                    ref={isShopping ? shoppingLinkRef : null}
                    to={item.path}
                    className={`sidebar-item${isActive ? ' active' : ''}`}
                    role="menuitem"
                    aria-current={isActive ? 'page' : undefined}
                    // Intercept Shopping click for guests
                    onClick={isShopping ? handleShoppingClick : undefined}
                  >
                    <span className="sidebar-item-icon" aria-hidden="true">{item.icon}</span>
                    <span className="sidebar-item-label">
                      {item.label}
                      {/* Optional hint for guests */}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Reused Login Required modal (same UX as in RecipeDetail) */}
      <LoginRequiredModal
        open={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          // Restore keyboard focus to the link that opened it (A11y)
          shoppingLinkRef.current?.focus();
        }}
        onConfirmLogin={() => {
          setShowLoginModal(false);
          // Navigate to login and preserve target, so post-login can redirect back
          // In your LoginPage, read location.state?.from and navigate to it after success.
          navigate('/login', { state: { from: '/shopping' } });
        }}
      />
    </>
  );
}
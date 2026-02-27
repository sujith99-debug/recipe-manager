/**
 * MainLayout Component
 * 
 * Main application layout wrapper providing:
 * - Sidebar navigation integration
 * - Responsive layout management
 * - Mobile menu handling with automatic close on route change
 * - Support for admin and public pages
 * - Page-specific styling and behavior
 * 
 * Features:
 * - Auto-closes sidebar on route navigation (mobile UX)
 * - Responsive grid layout (sidebar + main content)
 * - Page-specific styling via CSS classes
 * - Excluded from login pages
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Page content to render
 * @returns {JSX.Element} Layout container with sidebar and content area
 */
// MainLayout.jsx
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import { useSidebarStore } from '../Features/Auth/useSidebarStore';
import '../styles/MainLayout.css';

export default function MainLayout({ children }) {
  const location = useLocation();
  const { isOpen, closeSidebar, toggleSidebar } = useSidebarStore();
  const isAdminPage = location.pathname.startsWith('/admin');
  const isLogin = location.pathname.includes('/login');

  /**
   * Close sidebar when route changes
   * Improves mobile UX by auto-dismissing menu on navigation
   */
  useEffect(() => {
    //On mobile, after navigation, you don’t want the sidebar covering the new page; it should auto-dismiss.
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  return (
    <div className={`main-layout ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>

      {/* Sidebar */}
      {!isLogin && <Sidebar />}

      {/* Mobile overlay ONLY when open */}
      {isOpen && !isLogin && (
        <div className="layout-overlay active" aia-label="Close sidebar" onClick={closeSidebar} />
      )}

      <main className={`main-content ${isAdminPage ? 'admin' : ''}`}>
        {children}
      </main>
    </div>
  );
}

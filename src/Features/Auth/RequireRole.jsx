import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from './useAuthStore';

/**
 * RequireRole
 * -----------
 * Route guard for role-based access control (RBAC).
 *
 * Behavior:
 * - While auth is hydrating, show a lightweight loading state.
 * - If the user is NOT authenticated → redirect to /login.
 * - If the user IS authenticated but doesn't have the required role → redirect to /403.
 * - Otherwise, render the protected children.
 *
 * Why <Navigate> instead of <Link>?
 * - <Link> is for user-initiated navigation (visible link/button).
 * - <Navigate> performs an immediate, programmatic redirect as soon as this guard renders.
 *   That’s exactly what we want for route protection.
 *
 * Props:
 * - role: string (e.g., 'admin', 'editor', 'user') → required role to access this route
 * - children: ReactNode → content to render when authorized
 */
export default function RequireRole({ role, children }) {
  // Pull the current user and an initializer from your auth store (e.g., Zustand).
  // `init()` typically hydrates user state from storage or confirms a session.
  const { user, init } = useAuthStore();

  // Local loading flag to avoid flashing redirects while the store/user hydrates.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize/hydrate auth state.
    // If init() is async in your store, you can await it (see improved version below).
    init();

    // Small delay to allow init() to populate the user in the store.
    const t = setTimeout(() => setLoading(false), 100);

    // Cleanup the timer if this component unmounts.
    return () => clearTimeout(t);
  }, [init]);

  // While hydrating, show a simple loading indicator.
  // A11Y: You can enhance this with role="status" and aria-busy if needed.
  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        Loading authentication...
      </div>
    );
  }

  // Not authenticated → redirect to login.
  // `replace` prevents adding the protected URL to history (cleaner back button behavior).
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated but missing required role → redirect to a 403 page.
  if (user.role !== role) {
    return <Navigate to="/403" replace />;
  }

  // Authorized: render protected content.
  return children;
}
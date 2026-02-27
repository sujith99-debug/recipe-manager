import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './useAuthStore';

/**
 * RequireAuth
 * -----------
 * Route guard that protects private routes.
 * - While auth is hydrating, shows a small loader.
 * - If user is NOT authenticated, automatically redirects to /login,
 *   preserving the "from" location so we can route back after login.
 * - If user IS authenticated, renders the protected children.
 *
 * Why <Navigate> and not <Link>?
 * - <Link> is for user-initiated navigation (a visible element the user clicks).
 * - <Navigate> is for programmatic, immediate redirection when this guard renders
 *   and determines the user is not allowed here. It updates the route without user action.
 */
export default function RequireAuth({ children }) {
  // Pull user state and an init() function from your auth store (e.g., Zustand).
  // init() typically hydrates user state from storage or makes an auth check.
  const { user, init } = useAuthStore();

  // Local loading state to wait briefly for store hydration before deciding.
  const [loading, setLoading] = useState(true);

  // Capture the current location so we can send the user back here after login.
  const loc = useLocation();

  useEffect(() => {
    // Kick off auth initialization (e.g., load user from localStorage / cookie / API).
    // If `init` returns a promise, you can await it; otherwise we keep the tiny delay.
    init();

    // Small delay lets the store populate `user` before we check it.
    // This prevents a "flash" of redirect before user is known.
    const t = setTimeout(() => setLoading(false), 100);

    // Cleanup timers on unmount.
    return () => clearTimeout(t);
  }, [init]);

  // While we're hydrating auth state, show a minimal loading indicator.
  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        {/* A11Y: Convey loading to screen readers semantically */}
        <div role="status" aria-live="polite" aria-busy="true">
          Loading authentication...
        </div>
      </div>
    );
  }

  // If no user after hydration, redirect to /login.
  // We pass `state={{ from: loc }}` so the login screen can send the user back
  // to where they were trying to go (e.g., after successful login: navigate(state.from)).
  // `replace` avoids polluting history with the protected page.
  if (!user) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }

  // Authenticated: render the protected content.
  return children;
}

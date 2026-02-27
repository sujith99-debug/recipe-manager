import React, { useEffect, useRef } from 'react';

export default function LoginRequiredModal({ open, onClose, onConfirmLogin }) {
  const dialogRef = useRef(null);

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  // Basic focus trap
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = dialog.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first?.focus();

    const trap = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    dialog.addEventListener('keydown', trap);
    return () => dialog.removeEventListener('keydown', trap);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      aria-hidden="false"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(30, 41, 59, 0.35)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        aria-describedby="login-modal-desc"
        style={{
          background: 'var(--surface)',
          color: 'var(--text)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-lg)',
          padding: '2.5rem 2.5rem 2rem 2.5rem',
          minWidth: 340,
          maxWidth: '90vw',
          textAlign: 'center',
          border: '1.5px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" style={{ fontSize: 38, marginBottom: 12 }}>🔒</div>
        <h2 id="login-modal-title" style={{ margin: '0 0 10px 0', fontWeight: 700 }}>Login Required</h2>
        <p id="login-modal-desc" style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)' }}>
          You need to login to perform the action.
        </p>
        <button
          style={{
            background: '#fff',
            color: '#232946',
            border: '1.5px solid #ececec',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 16,
            padding: '12px 32px',
            boxShadow: '0 2px 12px rgba(30, 41, 59, 0.06)',
            cursor: 'pointer',
            marginBottom: 8,
            transition: 'background 0.18s, color 0.18s',
          }}
          onClick={onConfirmLogin}
        >
          Login
        </button>
        <br />
        <button
          style={{
            background: 'none',
            color: 'var(--text-secondary)',
            border: 'none',
            fontSize: 15,
            marginTop: 8,
            cursor: 'pointer',
          }}
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
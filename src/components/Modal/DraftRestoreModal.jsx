import React from 'react';

/**
 * DraftRestoreModal Component
 * Reusable modal for confirmation actions (restore/discard, delete/cancel, etc.)
 *
 * @param {boolean} open - Whether the modal is visible
 * @param {function} onPrimary - Called when user clicks primary action
 * @param {function} onSecondary - Called when user clicks secondary action
 * @param {string} icon - Emoji or icon for modal (default 💾)
 * @param {string} title - Modal title (default 'Restore Draft?')
 * @param {string} message - Modal message (default draft message)
 * @param {string} primaryLabel - Primary button label (default 'Restore')
 * @param {string} secondaryLabel - Secondary button label (default 'Discard')
 */
export default function DraftRestoreModal({
  open,
  onPrimary,
  onSecondary,
  icon = '💾',
  title = 'Restore Draft?',
  message = 'A recent draft was found. Would you like to restore it or discard it?',
  primaryLabel = 'Restore',
  secondaryLabel = 'Discard',
}) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'rgba(30, 41, 59, 0.35)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        background: 'var(--surface)',
        color: 'var(--text)',
        borderRadius: 16,
        boxShadow: 'var(--shadow-lg)',
        padding: '2.5rem 2.5rem 2rem 2.5rem',
        minWidth: 340,
        maxWidth: '90vw',
        textAlign: 'center',
        border: '1.5px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ fontSize: 38, marginBottom: 12 }}>{icon}</div>
        <h2 style={{ margin: '0 0 10px 0', fontWeight: 700 }}>{title}</h2>
        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)' }}>{message}</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'space-between', marginTop: 8 }}>
          <button
            style={{
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 16,
              padding: '12px 32px',
              boxShadow: '0 2px 12px rgba(139, 92, 246, 0.06)',
              cursor: 'pointer',
              transition: 'background 0.18s, color 0.18s',
            }}
            onClick={onPrimary}
          >
            {primaryLabel}
          </button>
          <button
            style={{
              background: 'none',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 700,
              padding: '12px 32px',
              cursor: 'pointer',
              transition: 'background 0.18s, color 0.18s',
            }}
            onClick={onSecondary}
          >
            {secondaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

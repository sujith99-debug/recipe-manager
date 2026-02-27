/**
 * EmptyState Component
 * 
 * Displays a friendly empty state message when no data is available.
 * Used across the app (no recipes, no search results, no favorites, etc.).
 * 
 * Features:
 * - Customizable emoji icon for visual context
 * - Configurable title and description text
 * - Optional action button/element (e.g., link to create recipe)
 * - Responsive centered layout
 * - Consistent styling across the app
 * 
 * @component
 * @example
 * <EmptyState 
 *   icon="❤️"
 *   title="No favorites yet"
 *   description="Save your favorite recipes to see them here"
 *   action={<button>Browse recipes</button>}
 * />
 * 
 * @param {string} icon - Emoji to display (default: '📭' - mailbox)
 * @param {string} title - Main heading text (default: 'Nothing here yet')
 * @param {string} description - Optional subtitle/description text
 * @param {React.ReactNode} action - Optional action button or link element
 */

import React from 'react';
import '../../styles/EmptyState.css';

export default function EmptyState({ 
  icon = '📭',
  title = 'Nothing here yet',
  description = '',
  action = null 
}) {
  return (
    <div className="empty-state">
      {/* Large emoji icon for visual impact and context */}
      <div className="empty-state-icon">{icon}</div>
      
      {/* Main heading describing the empty state */}
      <h3 className="empty-state-title">{title}</h3>
      
      {/* Optional description providing more context or explanation */}
      {description && <p className="empty-state-description">{description}</p>}
      
      {/* Optional action element (usually a button or link to create/browse items) */}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

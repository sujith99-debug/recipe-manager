/**
 * LoadingState Component
 * 
 * Displays a loading spinner with optional text message.
 * Can render as inline component or fullscreen overlay.
 * Used while data is being fetched or processed.
 * 
 * Features:
 * - Animated spinner with visual feedback
 * - Customizable loading text
 * - Fullscreen overlay mode for blocking operations
 * - Inline mode for component-level loading states
 * 
 * @component
 * @example
 * // Inline loading
 * <LoadingState text="Fetching recipes..." />
 * 
 * // Fullscreen loading
 * <LoadingState text="Processing..." fullscreen={true} />
 * 
 * @param {string} text - Loading message to display (default: 'Loading...')
 * @param {boolean} fullscreen - If true, displays as full-screen overlay (default: false)
 */

import React from 'react';
import '../../styles/LoadingState.css';

export default function LoadingState({ text = 'Loading...', fullscreen = false }) {
  // Content structure: spinner and text message
  const content = (
    <div className="loading-state">
      {/* Animated spinner element defined in CSS */}
      <div className="spinner"></div>
      {/* Loading message text */}
      <p>{text}</p>
    </div>
  );

  // If fullscreen mode, wrap content in fullscreen container
  if (fullscreen) {
    return <div className="loading-state-fullscreen">{content}</div>;
  }

  // Otherwise return inline content
  return content;
}

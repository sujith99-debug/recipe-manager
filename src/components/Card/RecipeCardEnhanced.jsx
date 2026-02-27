/**
 * RecipeCardEnhanced Component
 * 
 * Premium recipe card with rich visual design and interactive features.
 * Displays comprehensive recipe information with filters and favorite management.
 * 
 * Features:
 * - High-quality recipe cover image with lazy loading
 * - Recipe title, description, and category badges
 * - Difficulty level ribbon badge (positioned in top-left corner)
 * - Total cook time display (prep + cook) with time formatting
 * - Serving count and cooking time metadata
 * - Recipe tags/categories (displays up to 3, shows +N for more)
 * - Heart icon favorite toggle in bottom-left overlay
 * - Login modal popup for non-authenticated users
 * - Smooth hover animations and transitions
 * - Fully responsive grid layout
 * 
 * State Management:
 * - **showLoginModal**: Controls login modal visibility for unauthorized users
 * - Uses `useFavorites` hook from Redux/Zustand for favorite state
 * - Uses `useAuthStore` for user authentication status
 * - Favorites persist per user ID across sessions
 * 
 * User Interactions:
 * - **Click card/link**: Navigate to recipe detail page using recipe slug
 * - **Click favorite button**: Toggle favorite status (shows login modal if not authenticated)
 * - **Image load failure**: Shows fallback emoji (🍳) placeholder
 * - **Login modal buttons**: Navigate to login page or dismiss modal
 * 
 * Styling:
 * - All styles in RecipeCardEnhanced.css (moved from inline)
 * - Responsive grid via parent container
 * - Dark mode support with CSS variables
 * - Smooth transitions and hover effects
 * 
 * Technical Details:
 * - Link component from react-router-dom for navigation
 * - preventDefault on favorite button to avoid card navigation
 * - Lazy loading enabled for images (performance)
 * - Modal uses fixed positioning with backdrop blur effect
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.recipe - Recipe object containing all recipe data
 * @param {string} props.recipe.id - Unique recipe identifier
 * @param {string} props.recipe.slug - URL-friendly recipe identifier
 * @param {string} props.recipe.title - Recipe display title
 * @param {string} props.recipe.description - Brief description of recipe
 * @param {string} props.recipe.coverImage - URL to cover image (optional)
 * @param {string} props.recipe.difficulty - Difficulty level ('easy', 'medium', 'hard')
 * @param {number} props.recipe.prepMinutes - Prep time in minutes (optional)
 * @param {number} props.recipe.cookMinutes - Cook time in minutes (optional)
 * @param {number} props.recipe.servings - Number of servings (optional)
 * @param {string[]} props.recipe.tags - Array of recipe tags/categories (optional)
 * 
 * @returns {JSX.Element} Enhanced recipe card with image overlay and modal
 * 
 * @example
 * const recipe = {
 *   id: '123',
 *   slug: 'grilled-salmon',
 *   title: 'Grilled Salmon',
 *   description: 'Pan-seared salmon with butter and herbs',
 *   coverImage: 'https://...',
 *   difficulty: 'easy',
 *   prepMinutes: 10,
 *   cookMinutes: 12,
 *   servings: 2,
 *   tags: ['seafood', 'healthy', 'quick']
 * };
 * return <RecipeCardEnhanced recipe={recipe} />;
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import { useAuthStore } from '../../Features/Auth/useAuthStore';
import '../../styles/RecipeCardEnhanced.css';

function RecipeCardEnhanced({ recipe }) {
  const user = useAuthStore(s => s.user);
  const { favorites, toggleFavorite } = useFavorites(user?.id);
  const isFavorited = favorites.includes(recipe.id);
  // Login modal state for non-authenticated users
  const [showLoginModal, setShowLoginModal] = useState(false);

  /**
   * Get CSS color class based on difficulty level
   * Used for visual difficulty indication in badges
   */
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  /**
   * Calculate total cook time and format for display
   * Sums prep time + cook time and formats as:
   * - "Xm" if less than 60 minutes
   * - "Xh" if exactly hours
   * - "Xh XXm" if hours and minutes
   */
  const getCookTime = () => {
    const total = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
    if (total < 60) return `${total} min`;
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  /**
   * Handle favorite button click
   * Shows login modal if user is not authenticated
   * Toggles favorite state if user is logged in
   */
  function handleFavoriteClick(e) {
    e.preventDefault(); // Prevent <Link> element from navigating
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    toggleFavorite(recipe.id);
  }

  return (
    <>
      {/* Login Modal - shown when user tries to favorite without being logged in */}
      {showLoginModal && (
        <div className="login-modal-backdrop">
          <div className="login-modal">
            <div className="login-modal-icon">🔒</div>
            <h2 className="login-modal-title">Login Required</h2>
            <p className="login-modal-description">
              You need to login to perform the action.
            </p>
            <button
              className="login-modal-button login-modal-button-primary"
              onClick={() => {
                setShowLoginModal(false);
                window.location.href = '/login';
              }}
            >
              Login
            </button>
            <br />
            <button
              className="login-modal-button login-modal-button-secondary"
              onClick={() => setShowLoginModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <Link to={`/recipe/${recipe.slug}`} className="recipe-card-enhanced">
        <div className="recipe-card-image-container">
          <div className="recipe-card-image">
            {recipe.coverImage ? (
              <img src={recipe.coverImage} alt={recipe.title} loading="lazy" />
            ) : (
              <div className="recipe-card-image-placeholder">🍳</div>
            )}
          </div>

          {/* Quick Info Overlay */}
          <div className="recipe-card-quick-info">
            <div className="recipe-card-time">
              <span>⏱️</span>
              <span>{getCookTime()}</span>
            </div>
            <button
              className={`recipe-card-favorite ${isFavorited ? 'active' : ''}`}
              onClick={handleFavoriteClick}
            >
              {isFavorited ? '❤️' : '🤍'}
            </button>
          </div>

          {/* Ribbon Difficulty Badge */}
          <div className="card-difficulty-ribbon">
            {recipe.difficulty && (
              <span className={`ribbon-badge ribbon-${recipe.difficulty.toLowerCase()}`}>
                {recipe.difficulty.charAt(0).toUpperCase() +
                  recipe.difficulty.slice(1).toLowerCase()}
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="recipe-card-body">
          <h3 className="recipe-card-title">{recipe.title}</h3>

          {recipe.description && (
            <p className="recipe-card-description">{recipe.description}</p>
          )}

          {/* Meta Info */}
          <div className="recipe-card-meta">
            {recipe.servings && (
              <span className="recipe-card-meta-item">
                <span className="meta-icon">👥</span>
                {recipe.servings} servings
              </span>
            )}
            {recipe.cookMinutes && (
              <span className="recipe-card-meta-item">
                <span className="meta-icon">🔥</span>
                {recipe.cookMinutes}m
              </span>
            )}
          </div>

          {/* Tags */}
          {recipe.tags && recipe.tags.length > 0 && (
            <div className="recipe-card-tags">
              {recipe.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="recipe-card-tag">
                  {tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase()}
                </span>
              ))}
              {recipe.tags.length > 3 && (
                <span className="recipe-card-tag-more">
                  +{recipe.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
    </>
  );
}

export default RecipeCardEnhanced;
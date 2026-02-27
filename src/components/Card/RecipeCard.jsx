/**
 * RecipeCard Component
 * 
 * Displays a premium recipe card in a grid layout with complete recipe information
 * and interactive controls. Designed for responsive grid displays with smooth animations
 * and accessibility support.
 * 
 * Visual Features:
 * - **Cover image**: Recipe cover image with error fallback (shows 🍽️ emoji placeholder)
 * - **Difficulty badge**: Color-coded badge (Easy=Green, Medium=Yellow, Hard=Red)
 * - **Recipe title**: Large readable heading text with hover animation
 * - **Description**: Truncated to 2 lines with ellipsis for overflow
 * - **Metadata**: Cook time (prep + cook), serving count with icons
 * - **Favorite button**: Heart icon in top-right, toggles favorite state
 * 
 * Interactive Capabilities:
 * - **Mouse clicks**: Click card to navigate to recipe detail page
 * - **Keyboard navigation**: Press Enter key to navigate to recipe
 * - **Favorite toggle**: Click heart icon in top-right to add/remove from favorites
 * - **Smooth animations**: Hover effects with image zoom, text color change, card lift
 * - **Image fallback**: Automatic fallback SVG if image URL fails to load
 * 
 * State Management:
 * - Uses `useFavorites` hook to manage user favorites list from localStorage/API
 * - Uses `useAuthStore` to check if user is logged in (required for favorites)
 * - Maintains local `imageError` state to track if cover image failed to load
 * - Prevents card navigation when favorite button is clicked (stopPropagation)
 * 
 * Styling & CSS:
 * - All styling defined in Card.css with CSS variables
 * - Responsive grid layout via parent container (auto-fill minmax)
 * - Dark mode support via CSS variables
 * - Smooth transitions on all interactive elements
 * - Premium shadows and borders for depth
 * 
 * Performance:
 * - Minimal re-renders - only updates on prop changes
 * - Memoizable component (no complex computations)
 * - Efficient image error handling
 * 
 * Accessibility:
 * - Keyboard focusable (tabIndex={0}, Enter key support)
 * - ARIA labels for all interactive elements
 * - Proper heading hierarchy in card body
 * - Role="button" on article element for semantic meaning
 * - Favorite toggle has descriptive aria-label with dynamic text
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.recipe - Recipe data object
 * @param {string} props.recipe.id - Unique recipe identifier (UUID or numeric)
 * @param {string} props.recipe.slug - URL-friendly recipe identifier for navigation
 * @param {string} props.recipe.title - Display title of the recipe (max 50 chars recommended)
 * @param {string} props.recipe.description - Brief description (1-2 sentences, 100-150 chars)
 * @param {string} props.recipe.coverImage - URL to recipe cover image (500x400px recommended)
 * @param {string} props.recipe.difficulty - Difficulty level: 'easy', 'medium', or 'hard'
 * @param {number} props.recipe.prepMinutes - Preparation time in minutes
 * @param {number} props.recipe.cookMinutes - Cooking time in minutes
 * @param {number} props.recipe.servings - Number of portions the recipe serves
 * 
 * @returns {JSX.Element} Recipe card article element with images, metadata, and interactive features
 * 
 * @example
 * const recipe = {
 *   id: '123',
 *   slug: 'chocolate-cake',
 *   title: 'Chocolate Cake',
 *   description: 'Rich and moist chocolate cake perfect for any occasion',
 *   coverImage: 'https://example.com/cake.jpg',
 *   difficulty: 'medium',
 *   prepMinutes: 15,
 *   cookMinutes: 35,
 *   servings: 8
 * };
 * return <RecipeCard recipe={recipe} />;
 */
import React from 'react';
import Badge from '../Badge/Badge';
import '../../styles/Card.css';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import { useAuthStore } from '../../Features/Auth/useAuthStore';

export default function RecipeCard({ recipe }) {
  /* ===== HOOKS AND STATE ===== */
  
  const nav = useNavigate();
  const user = useAuthStore(s => s.user);
  const { isFavorited, toggleFavorite } = useFavorites(user?.id);
  const isFav = isFavorited(recipe.id);
  const [imageError, setImageError] = React.useState(false);

  /* ===== EVENT HANDLERS ===== */

  /**
   * Handle favorite button click
   * Prevents card navigation and toggles favorite state for current user
   * Uses stopPropagation to prevent parent article click
   */
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toggleFavorite(recipe.id);
  };

  /**
   * Handle image loading error
   * Sets flag to show fallback SVG emoji placeholder
   * Triggered when recipe.coverImage URL fails to load
   */
  const handleImageError = () => {
    setImageError(true);
  };

  /* ===== CALCULATED VALUES ===== */

  /**
   * Difficulty badge CSS class mapping
   * Maps difficulty level to color-coded badge styling
   */
  const difficultyClass = `chip--${recipe.difficulty}`;
  
  /**
   * Fallback SVG image for broken images
   * Data URL with inline SVG showing 🍽️ emoji on light gray background
   * 500x400px size matches typical recipe card image aspect ratio
   */
  const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='400'%3E%3Crect fill='%23e2e8f0' width='500' height='400'/%3E%3Ctext x='50%' y='50%' font-size='80' text-anchor='middle' dy='.3em' fill='%23cbd5e1' font-family='system-ui'%3E🍽️%3C/text%3E%3C/svg%3E`;

  return (
    <article
      className="card"
      onClick={() => nav(`/recipe/${recipe.slug}`)}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') nav(`/recipe/${recipe.slug}`); }}
      role="button"
      aria-label={`Open ${recipe.title}`}
    >
      {/* ===== CARD IMAGE SECTION ===== */}
      <div className="card-img">
        <img 
          src={imageError ? fallbackImage : (recipe.coverImage || fallbackImage)} 
          alt={recipe.title}
          onError={handleImageError}
        />
        
        {/* Difficulty Badge - floating pill in top-left corner */}
        <div className="card-difficulty-badge">
          <Badge
            label={recipe.difficulty === 'easy' ? 'Easy' : recipe.difficulty === 'medium' ? 'Medium' : 'Hard'}
            variant={recipe.difficulty === 'easy' ? 'success' : recipe.difficulty === 'medium' ? 'warning' : 'error'}
            size="lg"
          />
        </div>
        
        {/* Favorite toggle button - heart in top-right corner */}
        <button
          className={`favorite-toggle ${isFav ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFav ? '❤️' : '🤍'}
        </button>
      </div>

      {/* ===== CARD BODY SECTION ===== */}
      <div className="card-body">
        {/* Recipe title - main heading */}
        <div className="card-title">{recipe.title}</div>
        
        {/* Recipe description - truncated to 2 lines */}
        <div className="card-desc">{recipe.description}</div>
        
        {/* Metadata - cook time and servings at bottom */}
        <div className="card-meta">
          {/* Total cook time = prep + cook minutes */}
          <div className="small">⏱️ {recipe.prepMinutes + recipe.cookMinutes} min</div>
          {/* Number of servings */}
          <div className="small">👥 {recipe.servings}</div>
        </div>
      </div>
    </article>
  );
}

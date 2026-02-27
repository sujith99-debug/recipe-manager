import React, { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../Auth/useAuthStore';
import { useFavorites } from '../../hooks/useFavorites';
import { useRecipes } from './hooks';
import '../../styles/RecipeListModern.css';
import RecipeCardEnhanced from '../../components/Card/RecipeCardEnhanced';

/**
 * RecipeList Component
 * 
 * Main recipe browsing interface with advanced filtering and search capabilities.
 * Provides a premium user experience with animated header, responsive filters,
 * and intelligent recipe discovery through multiple filtering dimensions.
 * 
 * Features:
 * - **Browse all recipes**: Published recipes visible to all users
 * - **Admin-only features**: View/filter published and draft recipes
 * - **Search functionality**: Real-time filtering by title, description, tags
 * - **Difficulty filtering**: Easy, Medium, Hard with visual indicators
 * - **Recipe type filtering**: Vegetarian, Non-Vegetarian categorization
 * - **Sorting options**: Rating, Newest, Trending, Difficulty
 * - **Favorites tab**: User-specific favorite recipes management
 * - **Premium header**: Animated gradient background with floating elements
 * - **Responsive grid**: Auto-fill layout adapts to screen size
 * - **Localization**: i18n support for international use
 * 
 * Filter Logic:
 * - Filters are applied in sequence: search → difficulty → vegetarian → status → favorites
 * - Non-admin users only see published recipes by default
 * - Admin users can filter by publication status (published/draft/all)
 * - Each filter option updates state and triggers re-computation
 * 
 * State Variables:
 * - **searchTerm**: User's recipe search query text
 * - **difficultyFilter**: Selected difficulty level (all/easy/medium/hard)
 * - **vegFilter**: Recipe type filter (all/veg/nonveg)
 * - **filterStatus**: Publication status for admin users (all/published/draft)
 * - **sortBy**: Sorting method (rating/newest/trending/difficulty)
 * - **showOnlyFavorites**: Toggle to show only favorited recipes
 * 
 * Performance Optimizations:
 * - Uses `useMemo` for filtering and sorting to prevent unnecessary recalculations
 * - Uses `useCallback` for event handlers to maintain referential equality
 * - Derived state for featured recipes from API data
 * 
 * User Interactions:
 * - Type in search to filter recipes in real-time
 * - Click difficulty/type/status pills to toggle filters
 * - Click sort buttons to change sorting order
 * - Click recipe card to view detailed recipe page
 * - Heart icon in recipe card to add/remove from favorites
 * 
 * Accessibility:
 * - Skip to content functionality for keyboard navigation
 * - ARIA labels on all interactive elements
 * - Semantic HTML with proper heading hierarchy
 * - Keyboard accessible filter buttons with aria-pressed
 * 
 * @component
 * @returns {JSX.Element} Complete recipe listing page with header, filters, and recipe grid
 * 
 * @example
 * return <RecipeList />;
 */
export default function RecipeList() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const { favorites } = useFavorites(user?.id);
  
  // Filter and view state
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [vegFilter, setVegFilter] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  /**
   * Check if a recipe is vegetarian by analyzing its categories
   * Excludes recipes tagged with meat-related keywords
   * This is a simple heuristic - production apps might use a dedicated field
   */
  const isVegetarian = (recipe) => {
    const nonVegKeywords = ['poultry', 'meat', 'beef', 'chicken', 'fish', 'seafood', 'lamb', 'pork', 'salmon'];
    const cats = (recipe.allergens || []).map(c => c.toLowerCase());
    return !nonVegKeywords.some(kw => cats.some(c => c.includes(kw)));
  };

  // Fetch recipes from API
  const { data: recipes = [], isLoading, isError } = useRecipes();

  /**
   * Comprehensive recipe filtering and sorting
   * 
   * Filtering chain (in order):
   * 1. Search term - case-insensitive across title, description, tags
   * 2. Difficulty level - filter by easy/medium/hard
   * 3. Vegetarian/Non-Vegetarian - based on recipe categories
   * 4. Publication status - non-admins only see published, admins can filter
   * 5. Favorites - optional filter to show only favorited recipes
   * 
   * Sorting - applied after filtering:
   * - Rating: Highest to lowest (default)
   * - Newest: Most recently created first
   * - Trending: Most viewed recipes first
   * - Difficulty: Easy to Hard
   * 
   * Memoization prevents unnecessary recalculation on every render
   */
  const filtered = useMemo(() => {
    let result = recipes;

    /* ===== SEARCH FILTER ===== */
    // Filter by search term across multiple fields
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(r =>
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.tags?.some(t => t.toLowerCase().includes(term))
      );
    }

    /*Filer by Ingredients */

    /* ===== DIFFICULTY FILTER ===== */
    // Filter by difficulty level (easy, medium, hard)
    if (difficultyFilter !== 'all') {
      result = result.filter(r => r.difficulty?.toLowerCase() === difficultyFilter.toLowerCase());
    }

    /* ===== RECIPE TYPE FILTER ===== */
    // Filter by vegetarian/non-vegetarian status
    if (vegFilter === 'veg') {
      result = result.filter(r => isVegetarian(r));
    } else if (vegFilter === 'nonveg') {
      result = result.filter(r => !isVegetarian(r));
    }

    /* ===== PUBLICATION STATUS FILTER ===== */
    // Only show published recipes for non-admin users
    if (!user || user.role !== 'admin') {
      result = result.filter(r => r.isPublished !== false);
    } else if (filterStatus === 'published') {
      // For admin users with published filter
      result = result.filter(r => r.isPublished);
    } else if (filterStatus === 'draft') {
      // For admin users with draft filter
      result = result.filter(r => !r.isPublished);
    }
    // If filterStatus === 'all', show all recipes (no additional filtering)

    /* ===== FAVORITES FILTER ===== */
    // Show only recipes the user has favorited
    if (showOnlyFavorites) {
      result = result.filter(r => favorites.includes(r.id));
    }

    /* ===== SORTING ===== */
    return result.sort((a, b) => {
      // Sort by rating (highest to lowest)
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      
      // Sort by date created (newest first)
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      
      // Sort by view count (most viewed first)
      if (sortBy === 'trending') return (b.views || 0) - (a.views || 0);
      
      // Sort by difficulty (easy to hard, then by rating)
      if (sortBy === 'difficulty') {
        const diffOrder = { easy: 0, medium: 1, hard: 2 };
        return (diffOrder[a.difficulty?.toLowerCase()] || 0) - (diffOrder[b.difficulty?.toLowerCase()] || 0);
      }
      
      // Sort by publication status (published first)
      if (sortBy === 'published') {
        if (a.isPublished === b.isPublished) return new Date(b.createdAt) - new Date(a.createdAt);
        return b.isPublished ? 1 : -1;
      }
      return 0;
    });
  }, [recipes, searchTerm, difficultyFilter, vegFilter, filterStatus, sortBy, showOnlyFavorites, favorites, user]);

  const featured = useMemo(() => recipes.slice(0, 5), [recipes]);

  /**
   * Clear all filters and reset to default state
   * Returns user to "All recipes sorted by rating" view
   * Prevents unnecessary re-renders with useCallback
   */
  const handleClearFilters = useCallback(() => {
    setSearchTerm('');
    setDifficultyFilter('all');
    setVegFilter('all');
    setFilterStatus('all');
    setSortBy('rating');
    setShowOnlyFavorites(false);
  }, []);

  // Accessibility: skip to content
  function handleSkip(e) {
    e.preventDefault();
    const main = document.getElementById('main-content');
    if (main) main.focus();
  }

  /* ===== FILTER OPTIONS CONFIGURATION ===== */
  
  /**
   * Difficulty filter options
   * Each option includes label, value, and emoji icon
   */
  const difficultyOptions = [
    { label: t('all', 'All'), value: 'all', icon: '🌈' },
    { label: t('easy', 'Easy'), value: 'easy', icon: '🟢' },
    { label: t('medium', 'Medium'), value: 'medium', icon: '🟡' },
    { label: t('hard', 'Hard'), value: 'hard', icon: '🔴' }
  ];

  /**
   * Recipe type filter options (Vegetarian/Non-Vegetarian)
   * Each option includes label, value, and emoji icon
   */
  const typeOptions = [
    { label: t('all', 'All'), value: 'all', icon: '🍽️' },
    { label: t('veg', 'Veg'), value: 'veg', icon: '🥗' },
    { label: t('nonveg', 'Non-Veg'), value: 'nonveg', icon: '🥩' }
  ];

  /**
   * Sorting options for recipe results
   * Users can sort by rating, newest, trending, or difficulty
   */
  const sortOptions = [
    { label: 'Rating', value: 'rating' },
    { label: 'Newest', value: 'newest' },
    { label: 'Trending', value: 'trending' },
    { label: 'Difficulty', value: 'difficulty' }
  ];

  return (
    <main
      id="main-content"
      tabIndex="-1"
      aria-label={t('mainContent', 'Main Content')}
      className="recipe-list-main"
    >
      {/* ===== PREMIUM ANIMATED HEADER ===== */}
      <div className="recipe-list-header">
        {/* Floating decoration element - top right purple orb */}
        <div className="recipe-list-header-decor-top" />
        
        {/* Floating decoration element - bottom left cyan orb */}
        <div className="recipe-list-header-decor-bottom" />
        
        {/* Header content positioned above decorative elements */}
        <div className="recipe-list-header-content">
          <h1 className="recipe-list-header-title">
            {t('discoverRecipes', '🍽️ Discover Amazing Recipes')}
          </h1>
          <p className="recipe-list-header-subtitle">
            {t('exploreThousands', 'Explore thousands of delicious recipes curated just for you')}
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTENT AREA ===== */}
      <div className="recipe-list-content">
        {/* ===== REDESIGNED FILTER BAR ===== */}
        <Breadcrumb/>
        <div
          className="redesigned-filter-bar" style={{marginTop:16}}
          aria-label={t('filterBar', 'Filter Bar')}
        >
          {/* Difficulty Filters */}
          <div className="filter-group-inline">
            <span className="filter-label-inline">
              {t('difficulty', 'Difficulty')}:
            </span>
            {difficultyOptions.map(opt => (
              <button
                key={opt.value}
                className={`pill-filter${difficultyFilter === opt.value ? ' active' : ''}`}
                onClick={() => setDifficultyFilter(opt.value)}
                title={opt.label}
                aria-pressed={difficultyFilter === opt.value}
              >
                <span>{opt.icon}</span>{opt.label}
              </button>
            ))}
          </div>

          {/* Recipe Type Filters */}
          <div className="filter-group-inline">
            <span className="filter-label-inline">
              {t('type', 'Type')}:
            </span>
            {typeOptions.map(opt => (
              <button
                key={opt.value}
                className={`pill-filter${vegFilter === opt.value ? ' active' : ''}`}
                onClick={() => setVegFilter(opt.value)}
                title={opt.label}
                aria-pressed={vegFilter === opt.value}
              >
                <span>{opt.icon}</span>{opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* ===== TABS AND SEARCH SECTION ===== */}
        <div className="modern-tabs-container">
          {/* Tab Buttons Container */}
          <div className="modern-tabs-buttons">
            {[
              { label: 'All', value: 'all', icon: '📦', count: recipes.length },
              ...(user?.role === 'admin' ? [
                { label: 'Published', value: 'published', icon: '✅', count: recipes.filter(r => r.isPublished).length },
                { label: 'Drafts', value: 'draft', icon: '📝', count: recipes.filter(r => !r.isPublished).length }
              ] : []),
              { label: 'Favorites', value: 'favorites', icon: '❤️', count: favorites.length }
            ].map(tab => (
              <button
                key={tab.value}
                className={`modern-tab-btn${(tab.value === 'favorites' ? showOnlyFavorites : filterStatus === tab.value) ? ' active' : ''}`}
                onClick={() => {
                  if (tab.value === 'favorites') {
                    setShowOnlyFavorites(!showOnlyFavorites);
                  } else {
                    setShowOnlyFavorites(false);
                    setFilterStatus(tab.value);
                  }
                }}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span className="tab-label">{tab.label}</span>
                <span className="tab-count">({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Search Input Section */}
          <div className="modern-tabs-search">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={t('search', 'Search...')}
              className="recipe-search-input"
              aria-label="Search recipes"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="recipe-search-clear"
                aria-label="Clear search"
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* ===== SORT OPTIONS ===== */}
        <div className="sort-controls">
          <span className="sort-label">{t('sortBy', 'Sort by')}:</span>
          {sortOptions.map(opt => (
            <button
              key={opt.value}
              className={`sort-option-btn${sortBy === opt.value ? ' active' : ''}`}
              onClick={() => setSortBy(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* ===== RECIPE GRID ===== */}
        {filtered.length > 0 ? (
          <div className="recipe-grid">
            {filtered.map(recipe => (
              <RecipeCardEnhanced
                key={recipe.id}
                recipe={recipe}
                onClick={() => navigate(`/recipe/${recipe.slug}`)}
              />
            ))}
          </div>
        ) : (
          /* Empty state shown when no recipes match current filters */
          <div className="empty-state">
            <div className="empty-emoji">🔍</div>
            <h3>{t('noRecipesFound', 'No recipes found')}</h3>
            <p>{t('noRecipesMessage', "We couldn't find any recipes matching your criteria.")}</p>
            <button 
              className="btn-primary"
              onClick={handleClearFilters}
            >
              {t('clearFilters', 'Clear Filters')}
            </button>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

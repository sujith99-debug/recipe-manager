/**
 * useFavoritesStore and useFavorites Hook
 * 
 * Zustand-based state management for user favorites/bookmarked recipes.
 * Persists favorites to localStorage with email-based user discrimination.
 * Allows multiple users to maintain separate favorites lists on same device.
 * 
 * Store State:
 * - favorites: Array of recipe IDs that user has favorited
 * - loading: Boolean indicating initial load state
 * - userId: Email or identifier for current user
 * 
 * Key Features:
 * - Email-based persistent user identification (admin_email, guest_email)
 * - localStorage persistence with key: "favorites:{userId}"
 * - Auto-sync when user changes (logout, login different user)
 * - Separate favorites list per user on same device
 * - Loading state for async initialization
 * 
 * @example
 * // In a component
 * const { favorites, toggleFavorite, isFavorited, loading } = useFavorites(userId);
 * 
 * // Add/remove from favorites
 * if (isFavorited(recipeId)) {
 *   toggleFavorite(recipeId); // removes it
 * } else {
 *   toggleFavorite(recipeId); // adds it
 * }
 */

import React from "react";
import create from "zustand";

/**
 * Helper function to generate localStorage key based on userId
 * 
 * Key format: "favorites:{userId}"
 * Example: "favorites:admin_email" or "favorites:guest_email"
 * 
 * @param {string} userId - User email or identifier
 * @returns {string} localStorage key for this user's favorites
 */
const getFavoritesKey = (userId) => userId ? `favorites:${userId}` : "favorites:guest";

/**
 * Zustand store for managing favorites state
 * Persists to localStorage and supports multiple users
 */
export const useFavoritesStore = create((set, get) => ({
  // Array of recipe IDs marked as favorite by current user
  favorites: [],
  // Loading state while initializing from localStorage
  loading: true,
  // Current user's email/identifier
  userId: null,
  
  /**
   * init: Initialize favorites from localStorage for given user
   * 
   * Called once on first hook usage to hydrate state from storage.
   * If no stored favorites, starts with empty array.
   * 
   * @param {string} userId - User email or identifier
   */
  init: (userId) => {
    const key = getFavoritesKey(userId);
    const stored = localStorage.getItem(key);
    set({ favorites: stored ? JSON.parse(stored) : [], loading: false, userId });
  },
  
  /**
   * toggleFavorite: Add or remove a recipe from favorites
   * 
   * If recipe already favorited: removes it
   * If recipe not favorited: adds it
   * Changes are immediately persisted to localStorage.
   * 
   * @param {string} recipeId - ID of recipe to toggle
   */
  toggleFavorite: (recipeId) => {
    const { favorites, userId } = get();
    // Check if recipe is already in favorites and toggle accordingly
    const updated = favorites.includes(recipeId)
      ? favorites.filter((id) => id !== recipeId)
      : [...favorites, recipeId];
    // Update store state
    set({ favorites: updated });
    // Persist to localStorage immediately
    const key = getFavoritesKey(userId);
    localStorage.setItem(key, JSON.stringify(updated));
  },

  /**
   * isFavorited: Check if a recipe is in user's favorites
   * 
   * @param {string} recipeId - ID of recipe to check
   * @returns {boolean} true if recipe is in favorites, false otherwise
   */
  isFavorited: (recipeId) => {
    const { favorites } = get();
    return favorites.includes(recipeId);
  },

  /**
   * clearFavorites: Remove all favorites and clear localStorage
   * 
   * Called on logout to prevent favorites from persisting
   * across user sessions.
   */
  clearFavorites: () => {
    const { userId } = get();
    const key = getFavoritesKey(userId);
    set({ favorites: [], userId: null });
    localStorage.removeItem(key);
  },

  /**
   * setUserId: Switch to different user (login/logout/switch user)
   * 
   * When user changes, load their favorites from localStorage.
   * If no stored favorites for new user, start with empty array.
   * Prevents mixing of different users' favorites.
   * 
   * @param {string} userId - New user's email/identifier
   */
  setUserId: (userId) => {
    const { userId: currentUserId } = get();
    // Only update if userId actually changed
    if (currentUserId !== userId) {
      const key = getFavoritesKey(userId);
      const stored = localStorage.getItem(key);
      set({ favorites: stored ? JSON.parse(stored) : [], userId, loading: false });
    }
  },
}));

/**
 * Hook for React components to use favorites functionality
 * 
 * Automatically initializes store and syncs when userId changes.
 * Components can safely call this with current userId.
 * 
 * @param {string} userId - Current user's email/identifier
 * @returns {Object} Object with:
 *   - favorites: Array of favorited recipe IDs
 *   - toggleFavorite: Function to add/remove from favorites
 *   - isFavorited: Function to check if recipe is favorited
 *   - loading: Boolean indicating if still loading from storage
 *   - clearFavorites: Function to clear all favorites (on logout)
 * 
 * @example
 * function RecipeCard({ id, userId }) {
 *   const { isFavorited, toggleFavorite } = useFavorites(userId);
 *   return (
 *     <button onClick={() => toggleFavorite(id)}>
 *       {isFavorited(id) ? '❤️' : '🤍'}
 *     </button>
 *   );
 * }
 */
export function useFavorites(userId) {
  // Destructure all store methods and state
  const { favorites, toggleFavorite, isFavorited, loading, init, clearFavorites, setUserId } = useFavoritesStore();
  
  // Initialize store from localStorage on first render
  // loading state ensures this only runs once
  React.useEffect(() => {
    if (loading) {
      init(userId);
    }
    // eslint-disable-next-line
  }, [loading]);

  // Sync favorites when userId changes (user login/logout/switch)
  // Loads new user's favorites from localStorage
  React.useEffect(() => {
    setUserId(userId);
    // eslint-disable-next-line
  }, [userId]);

  // Return public API for components to use
  return { favorites, toggleFavorite, isFavorited, loading, clearFavorites };
}

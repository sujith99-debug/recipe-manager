import React from "react";
import create from "zustand";

/**
 * Shopping Cart Store (Zustand)
 * 
 * Central state management for shopping cart functionality
 * Persists cart data to localStorage for persistence across sessions
 */

const CART_KEY = "shopping_cart";

/**
 * Zustand store for shopping cart
 * 
 * State:
 * - cart: Array of products in the cart
 * - loading: Boolean flag for initialization state
 * 
 * Methods:
 * - init: Initialize cart from localStorage
 * - addToCart: Add product to cart (increments quantity if already exists)
 * - removeFromCart: Remove product entirely from cart
 * - updateQuantity: Update quantity for a product
 * - clearCart: Remove all items and localStorage entry
 * - getCartTotal: Calculate total cart value
 * - getCartCount: Get total number of items
 */
export const useShoppingStore = create((set, get) => ({
  cart: [],
  loading: true,
  
  /**
   * Initialize cart from localStorage
   * Run on app startup to restore previous session's cart
   */
  init: () => {
    const stored = localStorage.getItem(CART_KEY);
    set({ cart: stored ? JSON.parse(stored) : [], loading: false });
  },
  
  /**
   * Add product to cart or increment quantity if already present
   * @param {Object} product - Product object to add
   * @param {number} quantity - Quantity to add (default: 1)
   */
  addToCart: (product, quantity = 1) => {
    const { cart } = get();
    const existingItem = cart.find(item => item.id === product.id);
    
    let updated;
    if (existingItem) {
      // If product already in cart, increment quantity
      updated = cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      // Otherwise, add new product to cart
      updated = [...cart, { ...product, quantity }];
    }
    
    set({ cart: updated });
    localStorage.setItem(CART_KEY, JSON.stringify(updated));
  },

  /**
   * Remove product entirely from cart
   * @param {string} productId - ID of product to remove
   */
  removeFromCart: (productId) => {
    const { cart } = get();
    const updated = cart.filter(item => item.id !== productId);
    set({ cart: updated });
    localStorage.setItem(CART_KEY, JSON.stringify(updated));
  },

  /**
   * Update quantity for a product
   * Removes product if quantity becomes 0 or less
   * @param {string} productId - ID of product
   * @param {number} quantity - New quantity
   */
  updateQuantity: (productId, quantity) => {
    const { cart } = get();
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    
    const updated = cart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );
    set({ cart: updated });
    localStorage.setItem(CART_KEY, JSON.stringify(updated));
  },

  /**
   * Clear all items from cart and remove from localStorage
   */
  clearCart: () => {
    set({ cart: [] });
    localStorage.removeItem(CART_KEY);
  },

  /**
   * Calculate total cart value
   * @returns {number} Sum of (price * quantity) for all items
   */
  getCartTotal: () => {
    const { cart } = get();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  /**
   * Get total number of items in cart
   * @returns {number} Sum of quantities for all cart items
   */
  getCartCount: () => {
    const { cart } = get();
    return cart.reduce((count, item) => count + item.quantity, 0);
  },
}));

/**
 * Hook for components to use the shopping cart
 * Initializes cart from localStorage on first use
 * 
 * @returns {Object} Cart state and methods
 */
export function useShoppingCart() {
  const { cart, loading, init, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount } = useShoppingStore();
  
  React.useEffect(() => {
    if (loading) {
      init();
    }
    // eslint-disable-next-line
  }, [loading]);

  return { 
    cart, 
    loading, 
    addToCart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartTotal, 
    getCartCount 
  };
}

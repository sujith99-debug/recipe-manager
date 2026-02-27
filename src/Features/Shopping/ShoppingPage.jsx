import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShoppingCart } from '../../hooks/useShoppingStore';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import shoppingProducts from '../../data/shoppingProducts.json';
import '../../styles/ShoppingPage.css';

/**
 * ShoppingPage Component
 * 
 * Comprehensive shopping interface for browsing and purchasing ingredients/products.
 * Features a premium header, advanced filtering/search, and responsive product grid.
 * 
 * Features:
 * - **Premium animated header** with gradient background and floating decoration elements
 * - **Advanced product filtering**: By category, search term, and custom sorting
 * - **Search functionality**: Real-time filtering by product name, description, or category
 * - **Sorting options**: By name (A-Z), price (low-high), price (high-low)
 * - **Category filter**: Dynamic dropdown populated from product data
 * - **Add to cart**: Per-product cart management with visual feedback
 * - **Cart counter**: Shows number of items in cart with checkout button
 * - **Added state animation**: 1.5 second visual feedback when product added
 * - **Empty state**: Friendly message when no products match filters
 * - **Responsive grid**: Auto-fill layout that adapts to screen size
 * - **Product placeholders**: SVG fallback images with shopping emoji for broken images
 * - **Out of stock handling**: Overlay and disabled button for unavailable items
 * 
 * State Management:
 * - **searchTerm**: Controlled input for product search
 * - **categoryFilter**: Selected category filter value
 * - **sortBy**: Current sort option (name, price-low, price-high)
 * - **addedItems**: Set of product IDs showing "added" confirmation
 * 
 * Filtering & Sorting Logic:
 * - Filters applied in this order: search → category → sort
 * - Search is case-insensitive and checks name, description, category
 * - Categories extracted dynamically from product data and sorted alphabetically
 * - Sort options rearrange products by name (A-Z) or price (ascending/descending)
 * 
 * User Interactions:
 * - **Search input**: Type to filter products in real-time
 * - **Clear button**: Quickly reset search with X button
 * - **Category dropdown**: Filter products by category
 * - **Sort dropdown**: Choose sorting method
 * - **Add to cart button**: Adds product with quantity 1, shows "Added!" state
 * - **Checkout button**: Only visible if cart has items, navigates to checkout
 * 
 * Styling & UX:
 * - Premium gradient header with CSS animations (float effect)
 * - Smooth hover effects on product cards
 * - Visual feedback (color change) for added items
 * - Disabled state styling for out of stock items
 * - Responsive design: full treatment on desktop, stacked on mobile
 * 
 * Technical Notes:
 * - Uses `useMemo` for products extraction (categories) and filtering for performance
 * - Uses `useCallback` for event handlers to prevent unnecessary re-renders
 * - Cart state managed by `useShoppingCart` hook (Redux/Zustand)
 * - Navigation via react-router-dom `useNavigate` hook
 * 
 * @component
 * @returns {JSX.Element} Complete shopping page with header, filters, products grid, and footer
 * 
 * @example
 * return <ShoppingPage />;
 */
export default function ShoppingPage() {
  /* ===== HOOKS AND STORE MANAGEMENT ===== */
  
  const navigate = useNavigate();
  const { cart, addToCart, getCartCount } = useShoppingCart();
  
  /* ===== STATE MANAGEMENT ===== */
  
  // Controlled input for product search across name, description, and category
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selected category filter (default 'all' shows all categories)
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Selected sorting method: 'name' (A-Z), 'price-low' (ascending), 'price-high' (descending)
  const [sortBy, setSortBy] = useState('name');
  
  // Set of product IDs that were recently added (for "Added!" visual feedback)
  // Gets cleared after 1.5 seconds via useCallback
  const [addedItems, setAddedItems] = useState(new Set());

  /* ===== DATA EXTRACTION AND FILTERING ===== */

  /**
   * Extract unique categories from products for filter dropdown
   * Categories are sorted alphabetically for better UX
   * Memoized to prevent recalculation on every render
   */
  const categories = useMemo(() => {
    const cats = new Set(shoppingProducts.map(p => p.category));
    return Array.from(cats).sort();
  }, []);

  /**
   * Filter and sort products based on user selections
   * Filtering order: search term → category → sorting
   * 
   * Search logic: Case-insensitive search across product name, description, and category
   * Category filter: Only show products matching selected category
   * Sorting: Three options - alphabetical name, price low-to-high, price high-to-low
   * 
   * Memoized for performance optimization to prevent unnecessary filtering recalculations
   */
  const filteredProducts = useMemo(() => {
    let result = shoppingProducts;

    // Filter by search term (checks name, description, and category fields)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      );
    }

    // Filter by selected category
    if (categoryFilter !== 'all') {
      result = result.filter(p => p.category === categoryFilter);
    }

    // Sort products based on selected sort option
    if (sortBy === 'name') {
      // Sort alphabetically by product name (A-Z)
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-low') {
      // Sort by price ascending (lowest to highest)
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      // Sort by price descending (highest to lowest)
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [searchTerm, categoryFilter, sortBy]);

  /* ===== EVENT HANDLERS ===== */

  /**
   * Handle adding a product to cart
   * Shows visual feedback "Added!" for 1.5 seconds after adding
   * Prevents unnecessary re-renders with useCallback
   */
  const handleAddToCart = useCallback((product) => {
    // Add product to cart with quantity of 1
    addToCart(product, 1);
    
    // Add product ID to "addedItems" set to show feedback
    setAddedItems(prev => new Set([...prev, product.id]));
    
    // Remove from "addedItems" after 1.5 seconds, reverting button to normal state
    setTimeout(() => {
      setAddedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(product.id);
        return newSet;
      });
    }, 1500);
  }, [addToCart]);

  /**
   * Navigate to checkout page
   * Only shown if cart has at least one item
   */
  const handleCheckout = () => {
    navigate('/shopping/checkout');
  };

  /**
   * Clear search input field
   * Used by the X button in search field
   */
  const handleClearSearch = () => {
    setSearchTerm('');
  };

  return (
    <main className="shopping-page">
      {/* ===== PREMIUM ANIMATED HEADER ===== */}
      <div className="shopping-header">
        {/* Floating decoration element - top right purple orb */}
        <div className="shopping-header-decor-top" />
        
        {/* Floating decoration element - bottom left cyan orb */}
        <div className="shopping-header-decor-bottom" />
        
        {/* Header content positioned above decorative elements */}
        <div className="shopping-header-content">
          <h1 className="shopping-header-title">
            🛒 Shop for Ingredients
          </h1>
          <p className="shopping-header-subtitle">
            Get fresh ingredients delivered to your door
          </p>
        </div>
      </div>



      <div className="shopping-container">
        {/* ===== FILTER BAR - Category Selection ===== */}
        <Breadcrumb />
        <div className="shopping-filter-bar" style={{marginTop:16}}>
          <div className="shopping-filter-group">
            <span className="shopping-filter-label">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="shopping-filter-select"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ===== TOP BAR - Search, Sort, and Checkout Controls ===== */}
        <div className="shopping-top-bar">
          {/* Search input with clear button */}
          <div className="shopping-search-container">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="shopping-search-input"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="shopping-search-clear"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {/* Sort dropdown and Checkout button */}
          <div className="shopping-controls">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="shopping-sort-select"
            >
              <option value="name">Sort: Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>

            {/* Checkout button - only shown if cart has items */}
            {cart.length > 0 && (
              <button
                onClick={handleCheckout}
                className="shopping-checkout-btn"
              >
                🛒 Checkout ({getCartCount()})
              </button>
            )}
          </div>
        </div>

        {/* ===== RESULTS INFO ===== */}
        <div className="shopping-results-info">
          <p className="shopping-results-count">
            Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* ===== PRODUCTS GRID ===== */}
        {filteredProducts.length > 0 ? (
          <div className="shopping-grid">
            {filteredProducts.map(product => {
              // Determine if product is in cart and find the cart item
              const inCart = cart.some(item => item.id === product.id);
              const itemInCart = cart.find(item => item.id === product.id);
              
              // Track if product was recently added for visual feedback animation
              const isAdded = addedItems.has(product.id);

              return (
                <div
                  key={product.id}
                  className="shopping-product-card"
                >
                  {/* Product Image with out-of-stock overlay and in-cart badge */}
                  <div className="shopping-product-image-wrapper">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="shopping-product-image"
                      onError={(e) => {
                        // Fallback SVG with shopping emoji if image fails to load
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='200'%3E%3Crect fill='%23e2e8f0' width='280' height='200'/%3E%3Ctext x='50%' y='50%' font-size='50' text-anchor='middle' dy='.3em' fill='%23cbd5e1' font-family='system-ui'%3E🛒%3C/text%3E%3C/svg%3E`;
                      }}
                    />
                    
                    {/* Out of Stock Overlay - shown when product stock is 0 */}
                    {!product.stock && (
                      <div className="shopping-out-of-stock">
                        Out of Stock
                      </div>
                    )}
                    
                    {/* In Cart Badge - shows quantity of product in cart */}
                    {inCart && (
                      <div className="shopping-in-cart-badge">
                        ✓ In Cart ({itemInCart.quantity})
                      </div>
                    )}
                  </div>

                  {/* Product Info Section */}
                  <div className="shopping-product-info">
                    <p className="shopping-product-category">
                      {product.category}
                    </p>
                    <h3 className="shopping-product-name">
                      {product.name}
                    </h3>
                    <p className="shopping-product-description">
                      {product.description}
                    </p>
                    <p className="shopping-product-unit">
                      📦 {product.unit}
                    </p>

                    {/* Price Display */}
                    <div className="shopping-price-container">
                      <p className="shopping-product-price">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>

                    {/* Add to Cart Button - different states based on product availability and cart status */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.stock}
                      className={`shopping-add-to-cart-btn ${isAdded ? 'added' : ''}`}
                    >
                      {isAdded ? '✓ Added!' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty state - shown when no products match current filters */
          <div className="shopping-empty-state">
            <p className="shopping-empty-icon">🔍</p>
            <h3 className="shopping-empty-title">
              No Products Found
            </h3>
            <p className="shopping-empty-message">
              Try adjusting your search or filter
            </p>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

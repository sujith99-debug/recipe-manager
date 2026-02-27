/**
 * Breadcrumb Navigation Component
 * 
 * Displays a hierarchical breadcrumb trail showing the user's current location
 * within the application structure. Helps users understand page hierarchy and
 * navigate easily to parent pages.
 * 
 * Features:
 * - Context-aware breadcrumb generation based on current route
 * - Responsive styling with flexbox layout
 * - Shows all parent pages and current page in sequence
 * - Last item is current page (non-clickable text)
 * - SEO-friendly semantic nav element
 * - Hover effects on clickable breadcrumb links
 * - Animated transitions on interactions
 * - Full dark mode support
 * 
 * Supported Routes:
 * - **Home** (/): Shows "Home"
 * - **Login** (/login): Shows "Login"
 * - **Admin Dashboard** (/admin): Home > Admin Dashboard
 * - **Create Recipe** (/admin/recipes/new): Home > Admin > Create Recipe
 * - **Edit Recipe** (/admin/recipes/:id/edit): Home > Admin > Edit Recipe
 * - **Recipe Details** (/recipe/:slug): Home > Recipe Details
 * - **Shopping** (/shopping): Home > Shopping
 * - **Checkout** (/shopping/checkout): Home > Shopping > Checkout
 * - **Order Confirmation** (/shopping/confirmation): Home > Shopping > Confirmation
 * - **Error Page** (/403): Home > Access Denied
 * 
 * Technical Details:
 * - Uses React Router's useLocation hook to detect current pathname
 * - Dynamic route matching with regex for parameter-based routes
 * - All styles defined in Breadcrumb.css with responsive design
 * - Supports light and dark mode via CSS variables
 * 
 * User Interactions:
 * - Click any breadcrumb link to navigate to that page
 * - Current page breadcrumb is not clickable
 * - Hover effect on links to indicate they're clickable
 * 
 * Accessibility:
 * - Semantic nav element with aria-label for screen readers
 * - Uses ol (ordered list) for proper breadcrumb structure
 * - Clear text labels for all navigation items
 * - Proper heading hierarchy maintained
 * 
 * @component
 * @returns {JSX.Element} Navigation breadcrumb trail with links to parent pages
 * 
 * @example
 * return <Breadcrumb />;
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../../styles/Breadcrumb.css';

/**
 * Route to breadcrumb mapping
 * Defines the breadcrumb trail for each route
 * Each crumb has a label and an optional 'to' URL for navigation
 */
const routeMap = {
  '/': [{ label: 'Home', to: '/' }],
  '/login': [{ label: 'Login', to: '/login' }],
  '/admin': [
    { label: 'Home', to: '/' },
    { label: 'Admin Dashboard', to: '/admin' }
  ],
  '/admin/recipes/new': [
    { label: 'Home', to: '/' },
    { label: 'Admin Dashboard', to: '/admin' },
    { label: 'Create Recipe', to: '/admin/recipes/new' }
  ],
  '/admin/recipes/:id/edit': [
    { label: 'Home', to: '/' },
    { label: 'Admin Dashboard', to: '/admin' },
    { label: 'Edit Recipe', to: '' }
  ],
  '/recipe/:slug': [
    { label: 'Home', to: '/' },
    { label: 'Recipe Details', to: '' }
  ],
  '/shopping': [
    { label: 'Home', to: '/' },
    { label: 'Shopping', to: '/shopping' }
  ],
  '/shopping/checkout': [
    { label: 'Home', to: '/' },
    { label: 'Shopping', to: '/shopping' },
    { label: 'Checkout', to: '/shopping/checkout' }
  ],
  '/shopping/confirmation': [
    { label: 'Home', to: '/' },
    { label: 'Shopping', to: '/shopping' },
    { label: 'Order Confirmation', to: '/shopping/confirmation' }
  ],
  '/403': [
    { label: 'Home', to: '/' },
    { label: 'Access Denied', to: '/403' }
  ]
};

/**
 * Determines breadcrumb trail for current pathname
 * Handles dynamic routes with regex pattern matching
 * 
 * @param {string} pathname - Current page pathname from useLocation
 * @returns {Array} Array of breadcrumb objects with label and to properties
 */
function getBreadcrumbs(pathname) {
  // Match dynamic recipe edit route: /admin/recipes/[id]/edit
  if (/^\/admin\/recipes\/[^/]+\/edit$/.test(pathname)) {
    return routeMap['/admin/recipes/:id/edit'];
  }
  
  // Match dynamic recipe detail route: /recipe/[slug]
  if (/^\/recipe\/.+/.test(pathname)) {
    return routeMap['/recipe/:slug'];
  }
  
  // Return breadcrumb for exact match or default to home
  return routeMap[pathname] || [{ label: 'Home', to: '/' }];
}

/**
 * Breadcrumb Component
 * Renders navigation breadcrumb trail with animations and hover effects
 */
export default function Breadcrumb() {
  const location = useLocation();
  const crumbs = getBreadcrumbs(location.pathname);

  return (
    <nav aria-label="Breadcrumb" className="breadcrumb-nav">
      <ol className="breadcrumb-list">
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;
          const isFirst = idx === 0;

          return (
            <li
              key={idx}
              className={`breadcrumb-item ${isLast ? 'active' : ''}`}
            >
              {/* Render link if not last item and URL exists, otherwise render plain text */}
              {crumb.to && !isLast ? (
                <Link to={crumb.to} className="breadcrumb-link">
                  <span className="breadcrumb-item-text">{crumb.label}</span>
                </Link>
              ) : (
                <span className="breadcrumb-item-text">{crumb.label}</span>
              )}

              {/* Separator displayed between items (not after last item) */}
              {!isLast && <span className="breadcrumb-separator">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

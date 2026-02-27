import React from 'react';
import '../../styles/Footer.css';

/**
 * Footer Component
 * 
 * Compact, responsive footer with:
 * - Brand section with description
 * - Quick navigation links (Browse, Favorites, Sign In)
 * - Category links (Breakfast, Lunch, Dinner, Desserts)
 * - Connect section (About, Contact, Privacy, Terms)
 * - Social media links
 * - Copyright notice
 * 
 * Responsive design:
 * - Multi-column grid on desktop (4 columns)
 * - Stacks vertically on mobile
 * - All text sizes scale with viewport using clamp()
 * - Icons and spacing adjust for different screen sizes
 * 
 * @component
 * @returns {JSX.Element} Footer with navigation and social links
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer Content */}
        <div className="footer-grid">
          <div className="footer-section">
            <div className="footer-brand">
              <div className="footer-icon">🍳</div>
              <h3 className="footer-title">RecipeBox</h3>
            </div>
            <p className="footer-desc">
              Discover, share, and organize your favorite recipes. Create a personalized collection of dishes you love.
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="/">Browse Recipes</a></li>
              <li><a href="/">My Favorites</a></li>
              <li><a href="/login">Sign In</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Categories</h4>
            <ul className="footer-links">
              <li><a href="/">Breakfast</a></li>
              <li><a href="/">Lunch</a></li>
              <li><a href="/">Dinner</a></li>
              <li><a href="/">Desserts</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Connect</h4>
            <ul className="footer-links">
              <li><a href="/">About Us</a></li>
              <li><a href="/">Contact</a></li>
              <li><a href="/">Privacy Policy</a></li>
              <li><a href="/">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Bottom Footer */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} RecipeBox. All rights reserved.
          </p>
          <div className="footer-social">
            <a href="/" aria-label="Facebook">f</a>
            <a href="/" aria-label="Twitter">𝕏</a>
            <a href="/" aria-label="Instagram">📷</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

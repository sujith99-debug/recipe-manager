/**
 * ErrorPage Component
 * 
 * Generic error page display for various HTTP error codes
 * Shows friendly error message with navigation options
 * 
 * Supported Errors:
 * - 404: Page Not Found (default)
 * - 403: Access Denied / Unauthorized
 * - Other HTTP error codes
 * 
 * Features:
 * - Customizable error code and title
 * - Error description message
 * - Navigation buttons (Home, Back)
 * - Responsive layout within MainLayout wrapper
 * - Styled for visual error state
 * 
 * Usage:
 * - Route component for 404/403 pages
 * - Manual navigation with navigate() to error page
 * - Can be triggered from permission checks (RequireRole)
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.code - HTTP error code (default: 404)
 * @param {string} props.title - Error title text (default: 'Page Not Found')
 * @param {string} props.message - Error description message
 * @returns {JSX.Element} Error page with navigation options
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../layouts/MainLayout';
import '../../styles/ErrorPage.css';

export default function ErrorPage({ code = 404, title = 'Page Not Found', message = '' }) {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="error-page">
        <div className="error-container">
          <div className="error-code">{code}</div>
          <h1 className="error-title">{title}</h1>
          {message && <p className="error-message">{message}</p>}
          
          <div className="error-actions">
            <button className="error-btn-primary" onClick={() => navigate('/')}>
              Back to Home
            </button>
            <button className="error-btn-secondary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

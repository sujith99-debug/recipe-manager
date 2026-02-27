import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/UnauthorizedPage.css';

export default function UnauthorizedRecipeCreate() {
  const navigate = useNavigate();

  return (
    <main className="unauthorized-container">
      <div className="unauthorized-content">
        {/* Big illustration/icon */}
        <div className="unauthorized-icon">🔒</div>

        {/* Main message */}
        <h1 className="unauthorized-title">Access Restricted</h1>
        <p className="unauthorized-subtitle">
          You don't have permission to create recipes
        </p>

        {/* Description */}
        <p className="unauthorized-description">
          Only administrators can create and manage recipes. If you believe this is an error, please contact the site administrator.
        </p>

        {/* Action buttons */}
        <div className="unauthorized-actions">
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            ← Browse Recipes
          </button>
          <button
            onClick={() => navigate('/login')}
            className="btn-secondary"
          >
            Sign in as Admin
          </button>
        </div>

        {/* Additional info */}
        <div className="unauthorized-info">
          <div className="info-box">
            <div className="info-icon">👤</div>
            <div>
              <h3>Register as Admin</h3>
              <p>Contact the site owner to register as an administrator</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

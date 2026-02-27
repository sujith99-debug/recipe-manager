import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listRecipes, deleteRecipe, updateRecipe } from '../../api/recipe';
import { useAuthStore } from '../Auth/useAuthStore';
import LoadingState from '../../components/LoadingState/LoadingState';
import Footer from '../../components/Footer/Footer';
import '../../styles/AdminDashboard.css';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import DraftRestoreModal from '../../components/Modal/DraftRestoreModal';

/**
 * AdminDashboard Component
 * 
 * Admin-only interface for managing all recipes (published and drafts)
 * Features:
 * - View all recipes with status badges (Published/Draft)
 * - Search recipes by title
 * - Sort by name, date, or status
 * - Filter by status (All, Published, Drafts)
 * - Statistics dashboard (total, published, drafts counts)
 * - Create new recipe button
 * - Edit recipe functionality
 * - Delete recipes with confirmation modal
 * - Publish/Unpublish toggle with confirmation
 * - Republish draft recipes
 * - Responsive table layout
 * 
 * @component
 * @returns {JSX.Element} Admin recipe management dashboard
 */
export default function AdminDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  
  // Recipe data and UI state
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterStatus, setFilterStatus] = useState('all');
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  /**
   * Load all recipes on component mount
   */
  useEffect(() => {
    listRecipes()
      .then(r => {
        setRecipes(r);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load recipes');
        setLoading(false);
      });
  }, []);

  /**
   * Calculate dashboard statistics
   * Counts: total recipes, published, drafts
   */
  const stats = useMemo(() => ({
    total: recipes.length,
    published: recipes.filter(r => r.isPublished).length,
    drafts: recipes.filter(r => !r.isPublished).length
  }), [recipes]);

  /**
   * Filter and sort recipes based on search, status, and sort option
   */
  const filtered = useMemo(() => {
    let result = recipes;

    // Search by recipe title
    if (search) {
      result = result.filter(r =>
        r.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by publication status
    if (filterStatus === 'published') {
      result = result.filter(r => r.isPublished);
    } else if (filterStatus === 'draft') {
      result = result.filter(r => !r.isPublished);
    }

    // Always sort after filtering
    let sorted = [...result];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'difficulty') {
      const order = { easy: 0, medium: 1, hard: 2 };
      sorted.sort(
        (a, b) =>
          (order[a.difficulty?.toLowerCase()] || 0) -
          (order[b.difficulty?.toLowerCase()] || 0)
      );
    }
    return sorted;
  }, [recipes, search, filterStatus, sortBy]);

  const handleDelete = useCallback(
    async (id) => {
      setDeleteId(id);
      setShowDeleteModal(true);
    },
    []
  );

  async function confirmDelete() {
    try {
      await deleteRecipe(deleteId, user.id);
      setRecipes(recipes.filter(r => r.id !== deleteId));
      setShowDeleteModal(false);
      setDeleteId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete recipe');
      setShowDeleteModal(false);
      setDeleteId(null);
    }
  }

  function cancelDelete() {
    setShowDeleteModal(false);
    setDeleteId(null);
  }

  const handleClearFilters = useCallback(() => {
    setSearch('');
    setFilterStatus('all');
    setSortBy('name');
  }, []);

  const handleUnpublish = useCallback(
    async (id) => {
      try {
        const updated = await updateRecipe(id, { isPublished: false }, user.id);
        setRecipes(recipes.map(r => r.id === id ? updated : r));
      } catch (err) {
        setError(err.message || 'Failed to unpublish recipe');
      }
    },
    [recipes, user.id]
  );

  const handleRepublish = useCallback(
    async (id) => {
      try {
        const updated = await updateRecipe(id, { isPublished: true }, user.id);
        setRecipes(recipes.map(r => r.id === id ? updated : r));
      } catch (err) {
        setError(err.message || 'Failed to republish recipe');
      }
    },
    [recipes, user.id]
  );

  if (loading) return <LoadingState fullscreen text="Loading dashboard..." />;

  const publishRate = stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0;

  return (
    <main className="admin-page">
      {/* Delete Confirmation Modal using reusable DraftRestoreModal */}
      <DraftRestoreModal
        open={showDeleteModal}
        icon="🗑️"
        title="Delete Recipe?"
        message="Are you sure you want to delete this recipe? This action cannot be undone."
        primaryLabel="Delete"
        secondaryLabel="Cancel"
        onPrimary={confirmDelete}
        onSecondary={cancelDelete}
      />
      {/* Premium Animated Header */}
      <div className="dashboard-hero">
        <div className="hero-blobs">
          <div className="hero-blob hero-blob--purple" />
          <div className="hero-blob hero-blob--blue" />
        </div>

        <div className="dashboard-hero__inner">
          <h1 className="dashboard-hero__title">Recipe Dashboard</h1>
          <p className="dashboard-hero__subtitle">
            Manage, create, and publish your culinary creations
          </p>
        </div>
      </div>

      {/* Breadcrumbs below main header */}
      <div className="dashboard-breadcrumb">
        <Breadcrumb />
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {error && (
          <div className="error-alert slideDown">
            <span className="error-alert__icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="stats-grid">
          <StatCard
            className="stat-card stat-card--total"
            label="Total Recipes"
            value={stats.total}
            icon="📚"
            progress={100}
          />
          <StatCard
            className="stat-card stat-card--published"
            label="Published"
            value={stats.published}
            icon="🚀"
            progress={publishRate}
          />
          <StatCard
            className="stat-card stat-card--drafts"
            label="Drafts"
            value={stats.drafts}
            icon="📝"
            progress={stats.total > 0 ? Math.round((stats.drafts / stats.total) * 100) : 0}
          />
          <StatCard
            className="stat-card stat-card--rate"
            label="Publish Rate"
            value={`${publishRate}%`}
            icon="📊"
            progress={publishRate}
          />
        </div>

        {/* Controls Section */}
        <div className="controls-card">
          <div className="controls-grid">
            <div>
              <label className="control-label">🔍 Search</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recipes..."
                className="control-input search-input"
              />
            </div>

            <div>
              <label className="control-label">⏱️ Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="control-input"
              >
                <option value="all">All Recipes</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>

            <div>
              <label className="control-label">📋 Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="control-input"
              >
                <option value="name">Name</option>
                <option value="date">Recently Created</option>
                <option value="difficulty">Difficulty</option>
              </select>
            </div>

            <button className="btn-clear" onClick={handleClearFilters}>
              Clear
            </button>
          </div>
        </div>

        {/* Create Button */}
        <button
          onClick={() => navigate('/admin/recipes/new')}
          className="create-btn"
        >
          <span className="create-btn__icon">➕</span> Create New Recipe
        </button>

        {/* Recipes Table */}
        {filtered.length === 0 ? (
          <div className="empty-card">
            <div className="empty-card__icon">📭</div>
            <h3 className="empty-card__title">No recipes found</h3>
            <p className="empty-card__subtitle">
              {search ? 'Try adjusting your search' : 'Create your first recipe to get started'}
            </p>
            <button
              onClick={() => navigate('/admin/recipes/new')}
              className="empty-card__cta"
            >
              Create Recipe
            </button>
          </div>
        ) : (
          <div className="recipes-table-container">
            <div className="table-wrapper">
              <table className="recipes-table">
                <thead>
                  <tr>
                    <th>Recipe</th>
                    <th>Difficulty</th>
                    <th>Status</th>
                    <th>Servings</th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((recipe, idx) => (
                    <tr key={recipe.id}>
                      <td className="td-title">{recipe.title}</td>
                      <td>
                        <span
                          className={[
                            'difficulty-badge',
                            recipe.difficulty === 'easy'
                              ? 'difficulty-badge--easy'
                              : recipe.difficulty === 'medium'
                              ? 'difficulty-badge--medium'
                              : 'difficulty-badge--hard'
                          ].join(' ')}
                        >
                          {recipe.difficulty === 'easy' && '🟢 '}
                          {recipe.difficulty === 'medium' && '🟡 '}
                          {recipe.difficulty === 'hard' && '🔴 '}
                          {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={[
                            'status-pill',
                            recipe.isPublished ? 'status-pill--published' : 'status-pill--draft'
                          ].join(' ')}
                        >
                          {recipe.isPublished ? '✓ Published' : '○ Draft'}
                        </span>
                      </td>
                      <td className="td-meta">{recipe.servings} servings</td>
                      <td className="td-actions">
                        <div className="actions">
                          <button
                            onClick={() => navigate(`/recipe/${recipe.slug}`)}
                            className="action action--view"
                            title="View"
                          >
                            👁️ View
                          </button>
                          <button
                            onClick={() => navigate(`/admin/recipes/${recipe.id}/edit`)}
                            className="action action--edit"
                            title="Edit"
                          >
                            ✏️ Edit
                          </button>
                          {recipe.isPublished ? (
                            <button
                              onClick={() => handleUnpublish(recipe.id)}
                              className="action action--unpublish"
                              title="Unpublish"
                              style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: '#ef4444',
                              }}
                            >
                              ⊗ Unpublish
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRepublish(recipe.id)}
                              className="action action--republish"
                              title="Republish"
                              style={{
                                background: 'rgba(16, 185, 129, 0.1)',
                                color: '#10b981',
                              }}
                            >
                              ↻ Republish
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(recipe.id)}
                            className="action action--delete"
                            title="Delete"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

function StatCard({ label, value, icon, progress, className }) {
  return (
    <div className={className}>
      <div className="stat-card__halo" />
      <div className="stat-card__header">
        <h3 className="stat-card__label">{label}</h3>
        <span className="stat-card__icon">{icon}</span>
      </div>
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__bar">
        {/* dynamic width via CSS custom property */}
        <div className="stat-card__bar-fill" style={{ ['--progress']: `${progress}%` }} />
      </div>
    </div>
  );
}
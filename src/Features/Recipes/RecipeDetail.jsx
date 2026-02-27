import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '../Auth/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import { useRecipes } from './hooks';
import Footer from '../../components/Footer/Footer';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import LoginRequiredModal from '../../components/Modal/LoginRequiredModal';
import '../../styles/RecipeDetailNew.css';
import ErrorPage from '../Error/ErrorPage';

/**
 * Outer component: very small, no heavy hooks.
 * We compute a stable user key (guest fallback) and
 * remount the inner component when that key changes.
 */
export default function RecipeDetail() {
  const { slug } = useParams();               // always called
  const user = useAuthStore(s => s.user);     // always called
  const [showLoginModal, setShowLoginModal] = useState(false); // local state for login modal

  // The magic: a stable key that changes from 'guest' to user.id after hydration.
  // This forces a remount of the inner component and avoids hook-order mismatches.
  const userKey = user?.id ?? 'guest';

  return (
    <RecipeDetailInner
      key={userKey}
      slug={slug}
      user={user}
    />
  );
}

/**
 * Inner component: contains all hooks (useFavorites, useRecipes, effects, etc.)
 * This component will mount fresh when userKey changes in the parent.
 */
function RecipeDetailInner({ slug, user }) {
  const navigate = useNavigate();

  const userIdForFavorites = user?.id ?? 'guest';
  const { isFavorited, toggleFavorite } = useFavorites(userIdForFavorites);

  // ===== Data fetch =====
  const { data: recipes = [], isLoading, isError, error } = useRecipes();

  // ===== Local UI state & refs =====
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [steps, setSteps] = useState([]);

  const mainRef = useRef(null);
  const liveRegionRef = useRef(null);
  const favButtonRef = useRef(null);
  const modalRef = useRef(null);

  // Find recipe by slug
  const recipe = useMemo(() => recipes.find(r => r.slug === slug), [recipes, slug]);

  useEffect(() => {
    if (recipe?.steps) setSteps(recipe.steps);
  }, [recipe]);

  // Polite SR announcer
  const announce = useCallback((msg) => {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = '';
      setTimeout(() => {
        liveRegionRef.current.textContent = msg;
      }, 10);
    }
  }, []);

  // Focus main when content ready
  useEffect(() => {
    if (!isLoading && recipe && mainRef.current) {
      mainRef.current.focus();
    }
  }, [isLoading, recipe]);

  // ESC closes modal and restores focus
  useEffect(() => {
    function handleKeyDown(e) {
      if (showLoginModal && e.key === 'Escape') {
        e.stopPropagation();
        setShowLoginModal(false);
        favButtonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [showLoginModal]);

  // Focus trap inside modal
  useEffect(() => {
    if (!showLoginModal) return;
    const dialog = modalRef.current;
    if (!dialog) return;

    const focusable = dialog.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first?.focus();

    function trap(e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    dialog.addEventListener('keydown', trap);
    return () => dialog.removeEventListener('keydown', trap);
  }, [showLoginModal]);

  // ===== Render branches =====

  if (isLoading) {
    return (
      <main className="rd-container rd-empty" role="main" aria-busy="true">
        <div className="rd-empty-card" role="status" aria-live="polite">
          <h2>Loading...</h2>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      // <main className="rd-container rd-empty" role="main" aria-labelledby="load-error-title">
      //   <div className="rd-empty-card" role="alert" aria-live="assertive">
      //     <div className="rd-empty-emoji" aria-hidden="true">⚠️</div>
      //     <h2 id="load-error-title">We couldn’t load this recipe</h2>
      //     <p>{error?.message || 'Please try again.'}</p>
      //     <div className="rd-actions">
      //       <button className="rd-btn" onClick={() => navigate('/')} aria-label="Back to Home">
      //         ← Back to Home
      //       </button>
      //     </div>
      //   </div>
      // </main>
      <ErrorPage code={500} title="Failed to Load Recipe" message={error?.message || 'Please try again.'} />
    );
  }

  if (!recipe) {
    return (
      // <main className="rd-container rd-empty" role="main" aria-labelledby="not-found-title">
      //   <div className="rd-empty-card" role="status" aria-live="polite">
      //     <div className="rd-empty-emoji" aria-hidden="true">😕</div>
      //     <h2 id="not-found-title">Recipe Not Found</h2>
      //     <p>The recipe you're looking for doesn't exist or may have been removed.</p>
      //     <div className="rd-actions">
      //       <button className="rd-btn" onClick={() => navigate('/')} aria-label="Back to Home">← Back to Home</button>
      //       <button className="rd-btn rd-ghost" onClick={() => navigate('/recipes')} aria-label="Browse recipes">Browse Recipes</button>
      //     </div>
      //   </div>
      // </main>
      <ErrorPage code={404} title="Recipe Not Found" message="The recipe you're looking for doesn't exist or may have been removed." />
    );
  }

  // ===== Helpers =====
  const isFav = user ? isFavorited(recipe.id) : false;

  function handleFavoriteClick() {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    toggleFavorite(recipe.id);
    announce(isFav ? 'Removed from favorites' : 'Added to favorites');
  }

  const handleCopyIngredients = () => {
    const text = recipe.ingredients
      .map(i =>
        `${i.quantity || ''} ${i.unit || ''} ${i.name} ${i.notes ? `(${i.notes})` : ''}`.trim()
      )
      .join('\n');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => announce('Ingredients copied to clipboard'))
        .catch(() => announce('Copy failed. You can select and copy manually.'));
    } else {
      announce('Copy is not supported in this browser.');
    }
  };

  const coverSrc =
    recipe.coverImage && recipe.coverImage.startsWith('data:')
      ? recipe.coverImage
      : (recipe.coverImage || 'https://source.unsplash.com/500x400/?food');

  const onImgError = (e) => {
    if (e?.target?.src?.includes('source.unsplash.com/500x400/?food')) return;
    e.target.src = 'https://source.unsplash.com/500x400/?food';
    announce('Recipe image failed to load. Showing a fallback image.');
  };

  const difficultyToken = recipe.difficulty?.toString().toLowerCase();

  // ===== Main render =====
  return (
    <>
      {/* Polite live region for SR announcements (visually hidden) */}
      <div
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          margin: -1,
          padding: 0,
          border: 0,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap'
        }}
      />

      <main
        role="main"
        aria-labelledby="recipe-title"
        style={{ background: 'var(--bg)', minHeight: '100vh', padding: 0 }}
        ref={mainRef}
        tabIndex={-1}
      >
        <Breadcrumb />

        {/* HERO */}
        <div className="rd-hero-row">
          <div className="rd-hero-container">
            {/* Left: Image */}
            <figure className="rd-hero-image">
              <img
                src={coverSrc}
                alt={recipe.coverImage ? `${recipe.title} – cover image` : `${recipe.title} – illustrative image`}
                onError={onImgError}
                style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              />
              <figcaption className="sr-only">{recipe.title}</figcaption>
            </figure>

            {/* Right: Content */}
            <div className="rd-hero-content">
              <h1 id="recipe-title" className="rd-hero-title">{recipe.title}</h1>
              <p className="rd-hero-desc">{recipe.description}</p>

              {/* Meta badges exposed as a list for SR grouping */}
              <div className="rd-meta-badges" role="list" aria-label="Recipe metadata">
                {recipe.difficulty && (
                  <span
                    className={`rd-badge rd-badge--${difficultyToken}`}
                    role="listitem"
                    aria-label={`Difficulty: ${recipe.difficulty}`}
                  >
                    {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
                  </span>
                )}
                {!!recipe.prepMinutes && (
                  <span className="rd-badge rd-badge--info" role="listitem" aria-label={`Prep time ${recipe.prepMinutes} minutes`}>
                    ⏱️ {recipe.prepMinutes} min prep
                  </span>
                )}
                {!!recipe.cookMinutes && (
                  <span className="rd-badge rd-badge--info" role="listitem" aria-label={`Cook time ${recipe.cookMinutes} minutes`}>
                    🔥 {recipe.cookMinutes} min cook
                  </span>
                )}
                {!!recipe.servings && (
                  <span className="rd-badge rd-badge--info" role="listitem" aria-label={`Servings ${recipe.servings}`}>
                    👥 {recipe.servings} servings
                  </span>
                )}
              </div>

              {/* Favorites toggle (unchanged logic) */}
              <button
                ref={favButtonRef}
                onClick={handleFavoriteClick}
                className={`rd-action-btn ${isFav ? 'active' : ''}`}
                aria-pressed={isFav}
                aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
              >
                {isFav ? '❤️' : '🤍'} {isFav ? 'Saved' : 'Save'}
              </button>

              {/* Admin edit */}
              {user?.role === 'admin' && (
                <button
                  onClick={() => navigate(`/admin/recipes/${recipe.id}/edit`)}
                  className="rd-action-btn rd-action-btn--primary"
                  aria-label="Edit recipe"
                  style={{ marginLeft: 8 }}
                >
                  ✏️ Edit Recipe
                </button>
              )}

              {/* Login Modal */}
              {showLoginModal && (
                <LoginRequiredModal
                  open={showLoginModal}
                  onClose={() => {
                    setShowLoginModal(false);
                    favButtonRef.current?.focus(); // restore focus
                  }}
                  onConfirmLogin={() => {
                    setShowLoginModal(false);
                    navigate('/login');
                  }}
                />
              )}
            </div>

            {/* Decorative vertical accent */}
            <div className="rd-hero-accent" aria-hidden="true"></div>
          </div>
        </div>

        {/* CONTENT ROW */}
        <div className="rd-content-row">
          <div className="rd-content-container">
            {/* Ingredients */}
            <section className="rd-card" aria-labelledby="ingredients-title">
              <div className="rd-card-header">
                <h2 id="ingredients-title">Ingredients</h2>
                <button
                  className="rd-copy-btn"
                  onClick={handleCopyIngredients}
                  aria-label="Copy ingredients to clipboard"
                >
                  📋 Copy
                </button>
              </div>
              <ul className="rd-ingredients-list">
                {recipe.ingredients.map((item, idx) => (
                  <li key={item.id || idx} className="rd-ingredient-item">
                    <span className="rd-ingredient-qty">{item.quantity} {item.unit}</span>
                    <span className="rd-ingredient-name">{item.name}</span>
                    {item.notes && <span className="rd-ingredient-note">{item.notes}</span>}
                  </li>
                ))}
              </ul>
            </section>

            {/* Steps */}
            <section className="rd-card" aria-labelledby="instructions-title">
              <div className="rd-card-header">
                <h2 id="instructions-title">Instructions</h2>
                {user?.role === 'admin' && (
                  <button
                    className="rd-card-action-btn"
                    onClick={() => navigate(`/admin/recipes/${recipe.id}/edit`)}
                    aria-label="Add instruction step"
                  >
                    ➕ Add Step
                  </button>
                )}
              </div>
              <ol className="rd-steps-list">
                {steps.map((step, idx) => (
                  <li key={step.id || idx} className="rd-step-item" aria-label={`Step ${idx + 1}`}>
                    <div className="rd-step-number" aria-hidden="true">{idx + 1}</div>
                    <div className="rd-step-body">
                      <p className="rd-step-text">{step.text}</p>
                      {!!step.timerSeconds && (
                        <span
                          className="rd-step-timer"
                          aria-label={`Estimated time ${Math.round(step.timerSeconds / 60)} minutes`}
                        >
                          ⏱️ {Math.round(step.timerSeconds / 60)} min
                        </span>
                      )}
                    </div>
                    {user?.role === 'admin' && (
                      <button
                        className="rd-step-edit-btn"
                        onClick={() => navigate(`/admin/recipes/${recipe.id}/edit`)}
                        aria-label={`Edit step ${idx + 1}`}
                        title={`Edit step ${idx + 1}`}
                      >
                        ✏️
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            {/* Nutrition */}
            <section className="rd-card" aria-labelledby="nutrition-title">
              <h2 id="nutrition-title">Nutrition (per serving)</h2>
              <div className="rd-nutrition-grid" role="list" aria-label="Nutrition information per serving">
                <div className="rd-nutrition-cell" role="listitem">
                  <span className="rd-nutrition-label">Calories</span>
                  <span className="rd-nutrition-value">{recipe.nutrition?.calories ?? '--'}</span>
                </div>
                <div className="rd-nutrition-cell" role="listitem">
                  <span className="rd-nutrition-label">Protein</span>
                  <span className="rd-nutrition-value">{recipe.nutrition?.protein ? `${recipe.nutrition.protein}g` : '--'}</span>
                </div>
                <div className="rd-nutrition-cell" role="listitem">
                  <span className="rd-nutrition-label">Carbs</span>
                  <span className="rd-nutrition-value">{recipe.nutrition?.carbs ? `${recipe.nutrition.carbs}g` : '--'}</span>
                </div>
                <div className="rd-nutrition-cell" role="listitem">
                  <span className="rd-nutrition-label">Fat</span>
                  <span className="rd-nutrition-value">{recipe.nutrition?.fat ? `${recipe.nutrition.fat}g` : '--'}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
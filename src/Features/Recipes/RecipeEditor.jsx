import React, { useEffect, useState, useCallback, useMemo } from 'react';
import StepOrganizer from '../../components/StepsDnd/StepOrganizer';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { v4 as uuid } from 'uuid';
import { readJSON, writeJSON } from '../../lib/storage';
import { listRecipes, createRecipe, updateRecipe, isSlugUnique } from '../../api/recipe';
import { useAuthStore } from '../Auth/useAuthStore';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import '../../styles/forms.css';
import DraftRestoreModal from '../../components/Modal/DraftRestoreModal';

/**
 * RecipeEditor Component
 *
 * Comprehensive recipe creation and editing interface
 * Features:
 * - Create new recipes from scratch
 * - Edit existing recipes
 * - Drag-and-drop recipe steps organization (StepOrganizer)
 * - Dynamic form fields with React Hook Form
 * - Ingredient management with quantity units
 * - Recipe metadata (difficulty, prep/cook time, servings)
 * - Nutrition information input
 * - Allergen tracking
 * - Tags and categories
 * - Cover image upload with preview
 * - Publish/Draft toggle
 * - Auto-save to localStorage (draft recovery)
 * - Slug generation and uniqueness validation
 * - Form validation and error handling
 *
 * @component
 * @returns {JSX.Element} Recipe editing form with dynamic fields
 */

const DRAFT_KEY = (id) => `draft:recipe:${id || 'new'}`;

// ---- Step text validation rules ----
const STEP_TEXT_MIN = 10; // minimum characters required for a step
const STEP_TEXT_MAX = 500; // maximum characters for a step
const STEP_TEXT_PATTERN = /^[a-zA-Z0-9\s\-&,().!:'"]+$/; // allowed characters

export default function RecipeEditor() {
  // Cover image upload state
  const [coverPreview, setCoverPreview] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draftRestored, setDraftRestored] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [pendingDraft, setPendingDraft] = useState(null);

  const { register, control, handleSubmit, watch, setValue, reset, formState } = useForm({
    mode: 'onBlur', // surface validation on blur; change to 'onChange' if you prefer live validation
    defaultValues: {
      title: '',
      description: '',
      coverImage: '',
      servings: 1,
      prepMinutes: 0,
      cookMinutes: 0,
      difficulty: 'easy',
      tags: '',
      categories: '',
      allergens: '',
      ingredients: [{ id: uuid(), name: '', quantity: '', unit: '', notes: '' }],
      steps: [{ id: uuid(), text: '', timerSeconds: 0 }],
      nutrition: {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      },
      isPublished: false
    }
  });

  const { errors } = formState;

  const {
    fields: steps,
    append: appendStep,
    remove: removeStep,
    move: moveStep,
  } = useFieldArray({ control, name: 'steps' });

  // Handle cover image upload
  function handleCoverImageChange(e) {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCoverPreview(ev.target.result);
        setValue('coverImage', ev.target.result, { shouldDirty: true, shouldValidate: true });
      };
      reader.readAsDataURL(file);
    }
  }

  // Remove cover image
  function handleRemoveCoverImage() {
    setCoverPreview('');
    setValue('coverImage', '', { shouldDirty: true, shouldValidate: true });
  }

  const {
    fields: ingredients,
    append: appendIng,
    remove: removeIng,
  } = useFieldArray({ control, name: 'ingredients' });

  const formValues = watch();
  const isDirty = formState.isDirty;

  // Load recipe if editing
  useEffect(() => {
    if (id) {
      listRecipes().then((all) => {
        const found = all.find((r) => r.id === id);
        if (found) {
          setRecipe(found);
          reset({
            ...found,
            tags: (found.tags || []).join(', '),
            categories: (found.categories || []).join(', '),
            allergens: (found.allergens || []).join(', ')
          });
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [id, reset]);

  // Try to restore draft
  useEffect(() => {
    if (!draftRestored && !loading) {
      const draft = readJSON(DRAFT_KEY(id), null);
      if (draft) {
        setPendingDraft(draft);
        setShowDraftModal(true);
      }
    }
  }, [loading, id, reset, draftRestored]);

  // Autosave draft
  useEffect(() => {
    if (isDirty && !loading) {
      const timer = setTimeout(() => {
        writeJSON(DRAFT_KEY(id), formValues);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [formValues, isDirty, id, loading]);

  // Memoized computed values
  const ingredientCount = useMemo(
    () => ingredients.filter((i) => formValues.ingredients?.[ingredients.indexOf(i)]?.name).length,
    [ingredients, formValues.ingredients]
  );

  const stepCount = useMemo(
    () => steps.filter((s) => formValues.steps?.[steps.indexOf(s)]?.text).length,
    [steps, formValues.steps]
  );

  // Memoized callback handlers
  const handleSubmitDraft = useCallback((data) => {
    onSubmit(data, false);
  }, []);

  const handlePublish = useCallback(() => {
    handleSubmit((data) => onSubmit(data, true))();
  }, [handleSubmit]);

  const handleUnpublish = useCallback(async () => {
    setSaving(true);
    try {
      const payload = {
        isPublished: false
      };
      await updateRecipe(id, payload, user.id);
      localStorage.removeItem(DRAFT_KEY(id));
      setSaving(false);
      navigate('/admin', { state: { message: 'Recipe unpublished successfully' } });
    } catch (err) {
      setError(err.message || 'Failed to unpublish recipe');
      setSaving(false);
    }
  }, [id, user.id, navigate]);

  const handleCancel = useCallback(() => {
    navigate('/admin');
  }, [navigate]);

  async function onSubmit(data, publish = false) {
    setError('');
    setSaving(true);

    try {
      // ---- Basic validations ----
      if (!data.title.trim()) {
        setError('Title is required');
        setSaving(false);
        return;
      }
      if (!data.slug.trim()) {
        setError('Slug is required');
        setSaving(false);
        return;
      }
      if (data.ingredients.filter((i) => i.name).length === 0) {
        setError('Need at least 1 ingredient');
        setSaving(false);
        return;
      }
      if (data.steps.filter((s) => s.text).length === 0) {
        setError('Need at least 1 step');
        setSaving(false);
        return;
      }

      // ---- Step text validations (min/max length + allowed chars) ----
      for (let i = 0; i < data.steps.length; i++) {
        const raw = data.steps[i]?.text ?? '';
        const text = raw.trim();
        if (!text) continue; // already ensured at least one step exists
        if (text.length < STEP_TEXT_MIN) {
          setError(`Step ${i + 1} must be at least ${STEP_TEXT_MIN} characters`);
          setSaving(false);
          return;
        }
        if (text.length > STEP_TEXT_MAX) {
          setError(`Step ${i + 1} cannot exceed ${STEP_TEXT_MAX} characters`);
          setSaving(false);
          return;
        }
        if (!STEP_TEXT_PATTERN.test(text)) {
          setError(
            `Step ${i + 1} contains unsupported characters. Allowed: letters, numbers, spaces and - & , ( ) . ! : ' "`
          );
          setSaving(false);
          return;
        }
      }

      // ---- Cover image required and must be http(s) or data:image ----
      const cover = (data.coverImage || '').trim();
      const isHttp = /^https?:\/\//i.test(cover);
      const isData = /^data:image\/[a-zA-Z]+;base64,/.test(cover);
      if (!cover || (!isHttp && !isData)) {
        setError('Cover image is required and must be a valid http(s) URL or an uploaded image');
        setSaving(false);
        return;
      }

      // ---- Nutrition required, numeric, >= 0 (defensive) ----
      const nutrition = data.nutrition || {};
      const requiredNutriFields = ['calories', 'protein', 'carbs', 'fat'];
      for (const f of requiredNutriFields) {
        const val = nutrition[f];
        if (val === '' || val === null || val === undefined || Number.isNaN(val)) {
          setError(`Nutrition: ${f} is required`);
          setSaving(false);
          return;
        }
        if (val < 0) {
          setError(`Nutrition: ${f} cannot be negative`);
          setSaving(false);
          return;
        }
      }

      // Check slug uniqueness
      const isUnique = await isSlugUnique(data.slug, id);
      if (!isUnique) {
        setError('Slug already in use');
        setSaving(false);
        return;
      }

      // Prepare data
      const payload = {
        ...data,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        categories: data.categories ? data.categories.split(',').map((c) => c.trim()).filter(Boolean) : [],
        allergens: data.allergens ? data.allergens.split(',').map((a) => a.trim()).filter(Boolean) : [],
        ingredients: data.ingredients.filter((i) => i.name),
        steps: data.steps.filter((s) => s.text),
        isPublished: publish ? true : data.isPublished,
        servings: parseInt(data.servings),
        prepMinutes: parseInt(data.prepMinutes),
        cookMinutes: parseInt(data.cookMinutes),
        nutrition: {
          calories: parseInt(data.nutrition?.calories || 0),
          protein: parseInt(data.nutrition?.protein || 0),
          carbs: parseInt(data.nutrition?.carbs || 0),
          fat: parseInt(data.nutrition?.fat || 0)
        }
      };

      if (id && recipe) {
        // Update
        await updateRecipe(id, payload, user.id);
        localStorage.removeItem(DRAFT_KEY(id));
        setSaving(false);
        navigate('/admin', { state: { message: 'Recipe updated successfully' } });
      } else {
        // Create
        await createRecipe(payload, user.id);
        localStorage.removeItem(DRAFT_KEY('new'));
        setSaving(false);
        navigate('/admin', { state: { message: 'Recipe created successfully' } });
      }
    } catch (err) {
      setError(err.message || 'Failed to save recipe');
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'var(--bg)',
          padding: '40px var(--space-xl)'
        }}
      >
        <div
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px'
          }}
        >
          <div
            style={{
              fontSize: 48,
              opacity: 0.6,
              animation: 'spin 2s linear infinite'
            }}
          >
            ⚙️
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--text-secondary)'
            }}
          >
            Loading recipe editor...
          </div>
        </div>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </main>
    );
  }

  // Handler for drag end (must be inside component to access steps/moveStep)
  const handleStepDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = steps.findIndex((s) => s.id === active.id);
      const newIndex = steps.findIndex((s) => s.id === over.id);
      moveStep(oldIndex, newIndex);
    }
  };

  return (
    <main
      style={{
        background: 'var(--bg)',
        minHeight: '100vh',
        padding: '60px var(--space-xl)',
        paddingBottom: '100px'
      }}
    >
      {/* Premium Header Section */}
      <div
        style={{
          maxWidth: '1000px',
          margin: '0 auto',
          marginBottom: '40px'
        }}
      >
        <Breadcrumb />
        <div
          style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, #1a7d70 100%)',
            padding: '40px',
            borderRadius: '16px',
            color: 'white',
            boxShadow: '0 8px 32px rgba(13, 95, 84, 0.2)',
            marginBottom: '40px',
            marginTop: '16px'
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: '2.5em',
              fontWeight: 800,
              marginBottom: '12px',
              letterSpacing: '-0.5px'
            }}
          >
            {id ? '✏️ Edit Recipe' : '📝 Create New Recipe'}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '15px',
              opacity: 0.95,
              lineHeight: 1.6
            }}
          >
            {id ? 'Update your recipe details and make it even better' : 'Share your culinary creation with the world'}
          </p>
          {isDirty && (
            <div
              style={{
                marginTop: '16px',
                padding: '10px 14px',
                background: 'rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: 'fit-content',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              <span style={{ fontSize: '16px' }}>💾</span> Draft auto-saving...
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              padding: '16px 20px',
              background: 'rgba(220, 38, 38, 0.1)',
              border: '2px solid #fca5a5',
              borderRadius: '12px',
              color: '#991b1b',
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              animation: 'slideDown 0.3s ease'
            }}
          >
            <span style={{ fontSize: '20px' }}>⚠️</span>
            {error}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(handleSubmitDraft)} style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Basic Info Section */}
        <FormSection title="📋 Basic Information" icon="📋">
          <FormGrid columns={1}>
            <FormField label="Recipe Title" required error={errors.title}>
              <input
                className="input"
                {...register('title', {
                  required: 'Recipe title is required',
                  maxLength: { value: 100, message: 'Title cannot exceed 100 characters' },
                  pattern: {
                    value: /^[a-zA-Z0-9\s\-&(),.]+$/,
                    message: 'Title can only contain letters, numbers, and basic punctuation'
                  }
                })}
                maxLength={100}
                placeholder="e.g., Spaghetti Carbonara"
                inputMode="text"
                pattern="[a-zA-Z0-9 \-&(),.]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9\s\-&(),.]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  font: 'inherit',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: errors.title ? '2px solid #dc2626' : '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.title ? '#dc2626' : 'var(--primary)';
                  e.target.style.boxShadow = errors.title
                    ? '0 0 0 3px rgba(220, 38, 38, 0.1)'
                    : '0 0 0 3px rgba(13, 95, 84, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.title ? '#dc2626' : 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </FormField>

            <FormField label="URL Slug" required error={errors.slug}>
              <input
                className="input"
                {...register('slug', {
                  required: 'Slug is required',
                  maxLength: { value: 100, message: 'Slug cannot exceed 100 characters' },
                  pattern: { value: /^[a-z0-9\-]+$/, message: 'Slug can only contain lowercase letters, numbers, and hyphens' }
                })}
                maxLength={100}
                placeholder="e.g., spaghetti-carbonara"
                inputMode="text"
                pattern="[a-z0-9\-]+"
                onKeyPress={(e) => {
                  if (!/[a-z0-9\-]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  font: 'inherit',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: errors.slug ? '2px solid #dc2626' : '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = errors.slug ? '#dc2626' : 'var(--primary)';
                  e.target.style.boxShadow = errors.slug
                    ? '0 0 0 3px rgba(220, 38, 38, 0.1)'
                    : '0 0 0 3px rgba(13, 95, 84, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.slug ? '#dc2626' : 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </FormField>

            <FormField label="Short Description" required error={errors.description}>
              <textarea
                className="input"
                {...register('description', {
                  required: 'Description is required',
                  maxLength: { value: 200, message: 'Description cannot exceed 200 characters' }
                })}
                placeholder="Brief description of the recipe..."
                inputMode="text"
                pattern="[a-zA-Z0-9 \-&(),.]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9\s\-&(),.]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  font: 'inherit',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '14px',
                  minHeight: '100px',
                  resize: 'vertical',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(13, 95, 84, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </FormField>

            {/* Cover Image URL - required (accept http(s) or data URL) */}
            <FormField label="Cover Image URL" required error={errors.coverImage}>
              <input
                className="input"
                type="text" // allow both http(s) and data URLs
                aria-invalid={!!errors.coverImage}
                {...register('coverImage', {
                  required: 'Cover image is required',
                  validate: (v) => {
                    if (!v) return 'Cover image is required';
                    const isHttp = /^https?:\/\//i.test(v);
                    const isData = /^data:image\/[a-zA-Z]+;base64,/.test(v);
                    return isHttp || isData || 'Provide a valid image URL or upload an image';
                  }
                })}
                placeholder="Paste an image URL or upload a file"
                inputMode="text"
                style={{
                  ...inputStyle,
                  border: errors.coverImage ? '2px solid #dc2626' : inputStyle.border
                }}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>
          </FormGrid>

          <FormGrid columns={4}>
            <FormField label="Servings" error={errors.servings}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="1"
                {...register('servings', {
                  min: { value: 1, message: 'Must be at least 1' },
                  valueAsNumber: true
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>
            <FormField label="Prep Time (min)" error={errors.prepMinutes}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                {...register('prepMinutes', {
                  min: { value: 0, message: 'Cannot be negative' },
                  valueAsNumber: true
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>
            <FormField label="Cook Time (min)" error={errors.cookMinutes}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                {...register('cookMinutes', {
                  min: { value: 0, message: 'Cannot be negative' },
                  valueAsNumber: true
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>
            <FormField label="Difficulty">
              <select className="input" {...register('difficulty')} style={inputStyle} onFocus={inputFocus} onBlur={inputBlur}>
                <option value="easy">🟢 Easy</option>
                <option value="medium">🟡 Medium</option>
                <option value="hard">🔴 Hard</option>
              </select>
            </FormField>
          </FormGrid>
        </FormSection>

        {/* Cover Image Upload */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            marginBottom: 32,
            background: 'var(--surface)',
            borderRadius: 12,
            padding: '24px 32px',
            boxShadow: '0 4px 24px rgba(124,58,237,0.08)',
            border: '1px solid var(--border)'
          }}
        >
          <label
            htmlFor="cover-image-upload"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              cursor: 'pointer',
              background: 'linear-gradient(90deg, #a855f7 0%, #38bdf8 100%)',
              color: '#fff',
              padding: '12px 28px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 16,
              boxShadow: '0 2px 8px rgba(124,58,237,0.10)',
              transition: 'background 0.2s'
            }}
          >
            <span style={{ fontSize: 22 }}>📷</span> Upload Cover Image
            <input id="cover-image-upload" type="file" accept="image/*" onChange={handleCoverImageChange} style={{ display: 'none' }} />
          </label>

          {(coverPreview || formValues.coverImage) && (
            <>
              <img
                src={coverPreview || formValues.coverImage}
                alt="Recipe cover preview"
                style={{ maxHeight: 80, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
              />
              <button
                type="button"
                onClick={handleRemoveCoverImage}
                style={{
                  background: 'none',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
                title="Remove image"
              >
                Remove Image
              </button>
            </>
          )}
        </div>

        {/* Ingredients Section */}
        <FormSection title="🧂 Ingredients" count={ingredients.length}>
          {ingredients.length === 0 && (
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>
              No ingredients yet. Add your first ingredient!
            </div>
          )}
          {ingredients.map((field, idx) => (
            <div
              key={field.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 2fr auto',
                gap: 12,
                alignItems: 'center',
                marginBottom: 10
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <input
                  className="input"
                  {...register(`ingredients.${idx}.name`, { required: 'Ingredient name is required' })}
                  placeholder="Ingredient name"
                  inputMode="text"
                  pattern="[a-zA-Z0-9\s\-&(),.]+"
                  onKeyPress={(e) => {
                    if (!/[a-zA-Z0-9\s\-&(),.]/.test(e.key)) e.preventDefault();
                  }}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  aria-label={`Ingredient name ${idx + 1}`}
                />
                {errors.ingredients?.[idx]?.name && (
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#dc2626',
                      fontWeight: 500,
                      marginTop: '2px'
                    }}
                  >
                    {errors.ingredients[idx].name.message || 'This field is required'}
                  </span>
                )}
              </div>

              <input
                className="input"
                type="number"
                inputMode="numeric"
                {...register(`ingredients.${idx}.quantity`, { valueAsNumber: true })}
                placeholder="Qty"
                onKeyPress={(e) => {
                  if (!/[0-9.]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
                aria-label={`Quantity for ingredient ${idx + 1}`}
              />
              <input
                className="input"
                {...register(`ingredients.${idx}.unit`)}
                placeholder="Unit"
                inputMode="text"
                pattern="[a-zA-Z]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
                aria-label={`Unit for ingredient ${idx + 1}`}
              />
              <input
                className="input"
                {...register(`ingredients.${idx}.notes`)}
                placeholder="Notes (optional)"
                inputMode="text"
                pattern="[a-zA-Z0-9\s\-&(),.]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9\s\-&(),.]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
                aria-label={`Notes for ingredient ${idx + 1}`}
              />
              <button
                type="button"
                onClick={() => removeIng(idx)}
                aria-label={`Remove ingredient ${idx + 1}`}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#dc2626',
                  fontSize: 20,
                  cursor: 'pointer',
                  padding: 0,
                  marginLeft: 4
                }}
                title="Remove ingredient"
              >
                ✕
              </button>
            </div>
          ))}
          <AddButton onClick={() => appendIng({ id: uuid(), name: '', quantity: '', unit: '', notes: '' })}>
            + Add Ingredient
          </AddButton>
        </FormSection>

        {/* Cooking Steps Section */}
        <FormSection title="👨‍🍳 Cooking Steps" count={stepCount}>
          <StepOrganizer
            steps={steps}
            register={register}
            onChange={(nextSteps) => {
              nextSteps.forEach((step, idx) => moveStep(steps.findIndex((s) => s.id === step.id), idx));
            }}
            onRemove={removeStep}
            readOnly={false}
          />
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
            Tip: Each step should be {STEP_TEXT_MIN}–{STEP_TEXT_MAX} characters and use basic punctuation.
          </div>
          <AddButton onClick={() => appendStep({ id: uuid(), text: '', timerSeconds: 0 })}>+ Add Step</AddButton>
        </FormSection>

        {/* Nutrition Section */}
        <FormSection title="📊 Nutrition Per Serving">
          <FormGrid columns={4}>
            <FormFieldCompact label="Calories" error={errors.nutrition?.calories}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                aria-invalid={!!errors.nutrition?.calories}
                {...register('nutrition.calories', {
                  required: 'Calories is required',
                  valueAsNumber: true,
                  validate: (v) => !Number.isNaN(v) || 'Calories must be a number',
                  min: { value: 0, message: 'Cannot be negative' }
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  ...inputStyle,
                  border: errors.nutrition?.calories ? '2px solid #dc2626' : inputStyle.border
                }}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
              {/* {errors.nutrition?.calories && (
                <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
                  {errors.nutrition.calories.message || 'This field is required'}
                </span>
              )} */}
            </FormFieldCompact>

            <FormFieldCompact label="Protein (g)" error={errors.nutrition?.protein}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                aria-invalid={!!errors.nutrition?.protein}
                {...register('nutrition.protein', {
                  required: 'Protein is required',
                  valueAsNumber: true,
                  validate: (v) => !Number.isNaN(v) || 'Protein must be a number',
                  min: { value: 0, message: 'Cannot be negative' }
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  ...inputStyle,
                  border: errors.nutrition?.protein ? '2px solid #dc2626' : inputStyle.border
                }}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
              {/* {errors.nutrition?.protein && (
                <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
                  {errors.nutrition.protein.message || 'This field is required'}
                </span>
              )} */}
            </FormFieldCompact>

            <FormFieldCompact label="Carbs (g)" error={errors.nutrition?.carbs}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                aria-invalid={!!errors.nutrition?.carbs}
                {...register('nutrition.carbs', {
                  required: 'Carbs is required',
                  valueAsNumber: true,
                  validate: (v) => !Number.isNaN(v) || 'Carbs must be a number',
                  min: { value: 0, message: 'Cannot be negative' }
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  ...inputStyle,
                  border: errors.nutrition?.carbs ? '2px solid #dc2626' : inputStyle.border
                }}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
              {/* {errors.nutrition?.carbs && (
                <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
                  {errors.nutrition.carbs.message || 'This field is required'}
                </span>
              )} */}
            </FormFieldCompact>

            <FormFieldCompact label="Fat (g)" error={errors.nutrition?.fat}>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                aria-invalid={!!errors.nutrition?.fat}
                {...register('nutrition.fat', {
                  required: 'Fat is required',
                  valueAsNumber: true,
                  validate: (v) => !Number.isNaN(v) || 'Fat must be a number',
                  min: { value: 0, message: 'Cannot be negative' }
                })}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
                style={{
                  ...inputStyle,
                  border: errors.nutrition?.fat ? '2px solid #dc2626' : inputStyle.border
                }}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
              {/* {errors.nutrition?.fat && (
                <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
                  {errors.nutrition.fat.message || 'This field is required'}
                </span>
              )} */}
            </FormFieldCompact>
          </FormGrid>
        </FormSection>

        {/* Tags & Metadata Section */}
        <FormSection title="🏷️ Tags & Metadata">
          <FormGrid columns={1}>
            <FormField label="Tags (comma-separated)">
              <input
                className="input"
                {...register('tags')}
                placeholder="e.g., pasta, italian, vegetarian"
                inputMode="text"
                pattern="[a-zA-Z0-9,\s]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9,\s]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>

            <FormField label="Categories (comma-separated)">
              <input
                className="input"
                {...register('categories')}
                placeholder="e.g., main, dessert, breakfast"
                inputMode="text"
                pattern="[a-zA-Z0-9,\s]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9,\s]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>

            <FormField label="Allergens (comma-separated)">
              <input
                className="input"
                {...register('allergens')}
                placeholder="e.g., gluten, dairy, nuts"
                inputMode="text"
                pattern="[a-zA-Z0-9,\s]+"
                onKeyPress={(e) => {
                  if (!/[a-zA-Z0-9,\s]/.test(e.key)) e.preventDefault();
                }}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </FormField>
          </FormGrid>
        </FormSection>

        {/* Action Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: id && recipe?.isPublished ? '1fr 1fr 1fr auto' : '1fr 1fr auto',
            gap: '12px',
            marginTop: '40px',
            paddingTop: '20px',
            borderTop: '1px solid var(--border)'
          }}
        >
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '14px 24px',
              background: 'linear-gradient(135deg, var(--primary) 0%, #1a7d70 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '15px',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1,
              transition: 'all 0.3s',
              boxShadow: '0 8px 20px rgba(13, 95, 84, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseOver={(e) =>
              !saving &&
              ((e.target.style.transform = 'translateY(-2px)'),
              (e.target.style.boxShadow = '0 12px 30px rgba(13, 95, 84, 0.3)'))
            }
            onMouseOut={(e) => (
              (e.target.style.transform = 'translateY(0)'),
              (e.target.style.boxShadow = '0 8px 20px rgba(13, 95, 84, 0.2)')
            )}
          >
            <span style={{ fontSize: '16px' }}>💾</span>
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            style={{
              padding: '14px 24px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '15px',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1,
              transition: 'all 0.3s',
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseOver={(e) =>
              !saving &&
              ((e.target.style.transform = 'translateY(-2px)'),
              (e.target.style.boxShadow = '0 12px 30px rgba(16, 185, 129, 0.3)'))
            }
            onMouseOut={(e) => (
              (e.target.style.transform = 'translateY(0)'),
              (e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.2)')
            )}
          >
            <span style={{ fontSize: '16px' }}>🚀</span>
            {saving ? 'Publishing...' : 'Publish'}
          </button>

          {id && recipe?.isPublished && (
            <button
              type="button"
              onClick={handleUnpublish}
              disabled={saving}
              style={{
                padding: '14px 24px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '15px',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1,
                transition: 'all 0.3s',
                boxShadow: '0 8px 20px rgba(239, 68, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              onMouseOver={(e) =>
                !saving &&
                ((e.target.style.transform = 'translateY(-2px)'),
                (e.target.style.boxShadow = '0 12px 30px rgba(239, 68, 68, 0.3)'))
              }
              onMouseOut={(e) => (
                (e.target.style.transform = 'translateY(0)'),
                (e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.2)')
              )}
              title="Convert this published recipe to draft"
            >
              <span style={{ fontSize: '16px' }}>⊗</span>
              {saving ? 'Unpublishing...' : 'Unpublish'}
            </button>
          )}

          <button
            type="button"
            onClick={handleCancel}
            style={{
              padding: '14px 24px',
              background: 'rgba(15, 23, 42, 0.05)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '15px',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => ((e.target.style.background = 'rgba(15, 23, 42, 0.08)'), (e.target.style.transform = 'translateY(-2px)'))}
            onMouseOut={(e) => ((e.target.style.background = 'rgba(15, 23, 42, 0.05)'), (e.target.style.transform = 'translateY(0)'))}
          >
            ← Cancel
          </button>
        </div>
      </form>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      <Footer />
      <DraftRestoreModal
        open={showDraftModal}
        onPrimary={() => {
          reset(pendingDraft);
          setDraftRestored(true);
          setShowDraftModal(false);
        }}
        onSecondary={() => {
          setDraftRestored(true);
          setShowDraftModal(false);
        }}
        icon="💾"
        title="Restore Draft?"
        message="A recent draft was found. Would you like to restore it or discard it?"
        primaryLabel="Restore"
        secondaryLabel="Discard"
      />
    </main>
  );
}

// Helper Components
function FormSection({ title, icon, count, children }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        padding: '28px',
        borderRadius: '14px',
        border: '1px solid var(--border)',
        marginBottom: '24px',
        transition: 'all 0.2s'
      }}
    >
      <h2
        style={{
          margin: '0 0 24px 0',
          fontSize: '18px',
          fontWeight: 800,
          color: 'var(--text)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        {title}
        {count !== undefined && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '28px',
              height: '28px',
              background: 'rgba(13, 95, 84, 0.1)',
              color: 'var(--primary)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 700
            }}
          >
            {count}
          </span>
        )}
      </h2>
      {children}
    </div>
  );
}

function FormGrid({ columns, children }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          columns === 4 ? 'repeat(auto-fit, minmax(140px, 1fr))' : columns === 1 ? '1fr' : `repeat(${columns}, 1fr)`,
        gap: '16px'
      }}
    >
      {children}
    </div>
  );
}

function FormField({ label, required, children, error }) {
  return (
    <label
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--text)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        {label}
        {required && <span style={{ color: '#dc2626', fontSize: '16px' }}>*</span>}
      </span>
      {children}
      {error && (
        <span
          style={{
            fontSize: '12px',
            color: '#dc2626',
            fontWeight: 500,
            marginTop: '2px'
          }}
        >
          {error.message || 'This field is required'}
        </span>
      )}
    </label>
  );
}

function FormFieldCompact({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span
        style={{
          fontSize: '12px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}
      >
        {label}
      </span>
      {children}
      {error && (
        <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
          {error.message || 'This field is required'}
        </span>
      )}
    </div>
  );
}

function AddButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '12px 16px',
        background: 'transparent',
        border: '2px dashed var(--primary)',
        borderRadius: '8px',
        color: 'var(--primary)',
        fontWeight: 700,
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        marginTop: '8px'
      }}
      onMouseOver={(e) => {
        e.target.style.background = 'rgba(13, 95, 84, 0.05)';
        e.target.style.borderColor = '#1a7d70';
      }}
      onMouseOut={(e) => {
        e.target.style.background = 'transparent';
        e.target.style.borderColor = 'var(--primary)';
      }}
    >
      {children}
    </button>
  );
}

function ActionButton({ onClick, variant = 'primary', title, children }) {
  const bg = variant === 'danger' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(13, 95, 84, 0.1)';
  const color = variant === 'danger' ? '#dc2626' : 'var(--primary)';
  const bgHover = variant === 'danger' ? 'rgba(220, 38, 38, 0.15)' : 'rgba(13, 95, 84, 0.15)';

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        padding: '8px 12px',
        background: bg,
        border: 'none',
        borderRadius: '6px',
        color: color,
        fontWeight: 600,
        fontSize: '12px',
        cursor: 'pointer',
        transition: 'all 0.2s'
      }}
      onMouseOver={(e) => {
        e.target.style.background = bgHover;
      }}
      onMouseOut={(e) => {
        e.target.style.background = bg;
      }}
    >
      {children}
    </button>
  );
}

// Shared input styles
const inputStyle = {
  font: 'inherit',
  padding: '10px 12px',
  borderRadius: '6px',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  color: 'var(--text)',
  fontSize: '13px',
  transition: 'all 0.2s'
};

const inputFocus = (e) => {
  e.target.style.borderColor = 'var(--primary)';
  e.target.style.boxShadow = '0 0 0 3px rgba(13, 95, 84, 0.1)';
};

const inputBlur = (e) => {
  e.target.style.borderColor = 'var(--border)';
  e.target.style.boxShadow = 'none';
};
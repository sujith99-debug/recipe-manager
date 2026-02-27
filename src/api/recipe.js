import { v4 as uuid } from 'uuid';
import { readJSON, writeJSON } from '../lib/storage';
import { addActivity } from './activity';

// LocalStorage key under which all recipes are saved
const KEY = 'recipes';

// Small artificial delay to simulate network latency for async UX
// Data lives in localStorage, which is synchronous and instant. Real APIs are asynchronous and slow (tens–hundreds of ms).
// Adding a delay makes your UI behave like it’s talking to a server—so you can see loading states, skeletons, spinners, retries, etc., and tune the UX accordingly.
const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

/**
 * Get the full list of recipes.
 * Reads from local storage (or returns [] if none).
 */
export async function listRecipes() {
  await delay();
  return readJSON(KEY, []); // readJSON(key, defaultValue)
}

/**
 * Get a single recipe by its id.
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function getRecipeById(id) {
  const all = await listRecipes();
  // Return the first match or null if not found
  return all.find((r) => r.id === id) || null;
}

/**
 * Create a new recipe.
 * - Generates a UUID for id
 * - Stamps authorId and timestamps
 * - Prepends to the list (newest first)
 * - Persists to storage
 * - Logs an 'activity' entry
 * @param {object} payload - The recipe payload (title, slug, etc.)
 * @param {string} userId - The author’s user id
 * @returns {Promise<object>} The newly created recipe
 */
export async function createRecipe(payload, userId) {
  await delay();
  const all = await listRecipes();
  const now = new Date().toISOString();

  const recipe = {
    id: uuid(),          // unique recipe id
    ...payload,          // spread in form fields (title, slug, ingredients, etc.)
    authorId: userId,    // track who created it
    createdAt: now,      // ISO string timestamp
    updatedAt: now       // initially same as createdAt
  };

  // Add to the top so newest appears first
  all.unshift(recipe);

  // Persist the updated list
  writeJSON(KEY, all);

  // Append an activity log entry (e.g., for Activity Feed UI)
  addActivity({ type: 'create', recipeId: recipe.id, userId, timestamp: now });

  return recipe;
}

/**
 * Update an existing recipe by id using a shallow patch.
 * - Merges provided fields with existing recipe
 * - Updates updatedAt timestamp
 * - Persists changes and logs an activity entry
 * @param {string} id
 * @param {object} patch - Partial fields to update (e.g., { title, slug })
 * @param {string} userId - The user performing the update
 * @returns {Promise<object>} The updated recipe
 */
export async function updateRecipe(id, patch, userId) {
  await delay();
  const all = await listRecipes();

  // Find index of the recipe to update
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Not found');

  // Shallow-merge the patch onto the existing recipe
  const updated = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
  all[idx] = updated;

  // Persist the whole list
  writeJSON(KEY, all);

  // Record activity
  addActivity({ type: 'update', recipeId: id, userId, timestamp: updated.updatedAt });

  return updated;
}

/**
 * Delete a recipe by id.
 * - Filters it out of the list
 * - Persists and logs a delete activity
 * @param {string} id
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function deleteRecipe(id, userId) {
  await delay();
  const all = await listRecipes();

  // Keep everything except the one to delete
  writeJSON(KEY, all.filter((r) => r.id !== id));

  // Log the delete action
  addActivity({ type: 'delete', recipeId: id, userId, timestamp: new Date().toISOString() });
}

/**
 * Checks whether a slug is unique across recipes.
 * - Optionally excludes a recipe id (for updates)
 * @param {string} slug
 * @param {string} [excludeId] - When updating, ignore the current recipe’s id
 * @returns {Promise<boolean>}
 */
export async function isSlugUnique(slug, excludeId) {
  const all = await listRecipes();
  return !all.some((r) => r.slug === slug && r.id !== excludeId);
}
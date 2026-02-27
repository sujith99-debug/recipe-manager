/**
 * Slug Utilities Module
 * 
 * Provides text-to-slug conversion for URL-friendly recipe names.
 * Used for generating recipe identifiers from recipe titles.
 */

/**
 * slugify: Convert text to URL-safe slug format
 * 
 * Transformation steps:
 * 1. Convert to lowercase (url-safe)
 * 2. Trim whitespace from ends
 * 3. Remove special characters (keep only alphanumeric, spaces, hyphens)
 * 4. Replace multiple spaces with single hyphen
 * 5. Limit to 80 characters max
 * 
 * Examples:
 * - "Chocolate Chip Cookies!" → "chocolate-chip-cookies"
 * - "Italian Pasta Carbonara" → "italian-pasta-carbonara"
 * - "Crème Brûlée (French)" → "creme-brulee-french"
 * 
 * Used as recipe URL identifier when rendering recipe detail pages.
 * 
 * @param {string} text - Raw text to convert to slug
 * @returns {string} URL-safe slug format
 */
export function slugify(text = "") {
  return text
    .toString()
    // Convert uppercase to lowercase for URL safety
    .toLowerCase()
    // Remove leading/trailing whitespace
    .trim()
    // Remove special characters, keep alphanumeric, spaces, hyphens
    .replace(/[^\w\s-]/g, "")
    // Replace one or more spaces with single hyphen
    .replace(/\s+/g, "-")
    // Limit slug length to 80 characters
    .slice(0, 80);
}

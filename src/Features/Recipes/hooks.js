
//
// Custom hooks that wrap @tanstack/react-query for the Recipe feature.
// Each hook encapsulates a specific API call and its caching/invalidation strategy.
//
// Imports:
// - useQuery: for READ operations (GET) with caching, loading & error states.
// - useMutation: for WRITE operations (POST/PUT/DELETE).
// - useQueryClient: to manually read/write/invalidate the query cache.
// - api: your data-layer functions (listRecipes, getRecipeById, createRecipe, updateRecipe, deleteRecipe).

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../../api/recipe";

/**
 * useRecipes
 * ----------
 * Fetches the full list of recipes.
 *
 * - queryKey ["recipes"]: This is the cache ID for the list endpoint.
 *   Any component using this key will share the same cached data and lifecycle.
 * - queryFn: The function that returns a Promise for the data (api.listRecipes).
 *
 * Returns an object containing: { data, isLoading, isError, error, refetch, ... }
 * You can rename e.g. data: recipes in components for clarity.
 */
export function useRecipes() {
  return useQuery({
    queryKey: ["recipes"],
    queryFn: api.listRecipes,
  });
}

/**
 * useRecipe
 * ---------
 * Fetches a single recipe by id.
 *
 * - queryKey ["recipe", id]: A parameterized key → each id has its own cache bucket.
 * - queryFn: Calls the API using the id.
 * - enabled: !!id -> prevents running the query until id is truthy
 *             (avoids calling with undefined on first render).
 */
export function useRecipe(id) {
  return useQuery({
    queryKey: ["recipe", id],
    queryFn: () => api.getRecipeById(id),
    enabled: !!id,
  });
}

/**
 * useCreateRecipe
 * ---------------
 * Creates a new recipe (mutation).
 *
 * - Mutation function receives a variables object ({ payload, userId })
 *   to keep the hook flexible and explicit.
 * - onSuccess: Invalidate the ["recipes"] list so React Query refetches
 *   and shows the newly created item in the list.
 *
 */
export function useCreateRecipe() {
  const qc = useQueryClient();

  return useMutation(
    // mutationFn: receives variables when you call mutate()
    ({ payload, userId }) => api.createRecipe(payload, userId),
    {
      // After a successful create, refresh the recipes list.
      onSuccess: () => qc.invalidateQueries(["recipes"]),

      // (Optional) show toast on error:
      onError: (error) => toast.error(error?.message ?? "Failed to create recipe"),
    },
  );
}

/**
 * useUpdateRecipe
 * ---------------
 * Updates an existing recipe (mutation).
 *
 * - Expects an object with { id, patch, userId }.
 * - onSuccess: Invalidate the ["recipes"] list to refresh aggregated views.
 *   You can also update the item detail cache (["recipe", id]) for instant reflection.
 */
export function useUpdateRecipe() {
  const qc = useQueryClient();

  return useMutation(
    ({ id, patch, userId }) => api.updateRecipe(id, patch, userId),
    {
      // Basic approach: refetch the list so UI reflects new data
      onSuccess: (updated) => {
        // Update the detail cache for this item (snappier UX in detail pages):
        qc.setQueryData(["recipe", updated.id], updated);

        // Also invalidate the list to keep aggregated views consistent.
        qc.invalidateQueries(["recipes"]);
      },
    },
  );
}

/**
 * useDeleteRecipe
 * ---------------
 * Deletes a recipe (mutation).
 *
 * - Expects an object with { id, userId }.
 * - onSuccess: Invalidate the ["recipes"] list to remove the deleted item.
 */
export function useDeleteRecipe() {
  const qc = useQueryClient();

  return useMutation(
    ({ id, userId }) => api.deleteRecipe(id, userId),
    {
      // Simple approach: after delete succeeds, refetch the list.
      onSuccess: () => qc.invalidateQueries(["recipes"]),

    },
  );
}
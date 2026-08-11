import { useEffect, useRef, useState } from "react";
import { getRecipes, initialRecipes } from "./HomeModel";
import type { Recipe } from "../../types/Recipe";

export function useHomeViewModel(searchQuery: string) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Bug fix: every keystroke used to fire its own search request with no
  // guard against them resolving out of order — a slow response for an
  // earlier, half-typed query could arrive *after* the response for the
  // final query and silently overwrite it with stale results. This ref
  // tracks a monotonically increasing request id so any response that
  // isn't for the most recently fired request gets ignored.
  const latestRequestId = useRef(0);

  async function loadRandomRecipes() {
    const requestId = ++latestRequestId.current;
    setLoading(true);
    setError(null);
    setHasSearched(false);
    try {
      const results = await initialRecipes();
      if (requestId !== latestRequestId.current) return; // a newer request won the race
      setRecipes(results);
    } catch (err) {
      if (requestId !== latestRequestId.current) return;
      setError(err instanceof Error ? err.message : "Could not load recipes.");
    } finally {
      if (requestId === latestRequestId.current) setLoading(false);
    }
  }

  async function runSearch(query: string) {
    const requestId = ++latestRequestId.current;
    setLoading(true);
    setError(null);
    try {
      const results = await getRecipes(query);
      if (requestId !== latestRequestId.current) return; // a newer request won the race
      setRecipes(results);
      setHasSearched(true);
    } catch (err) {
      if (requestId !== latestRequestId.current) return;
      setError(err instanceof Error ? err.message : "Search failed.");
    } finally {
      if (requestId === latestRequestId.current) setLoading(false);
    }
  }

  // Load a fresh batch of random recipes on first mount.
  useEffect(() => {
    loadRandomRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to the header search box: debounce so we don't fire a request on
  // every single keystroke, then run a search once typing settles down,
  // or fall back to random recipes when the search is cleared.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        runSearch(searchQuery);
      } else if (hasSearched) {
        loadRandomRecipes();
      }
    }, 400);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  return { recipes, loading, error, hasSearched };
}

import { useEffect, useState } from "react";
import { loadFavourites } from "./FavouritesModel";
import type { Recipe } from "../../types/Recipe";
import { useAuth } from "../../context/AuthContext";

export function useFavouritesViewModel() {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadUserFavourites() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const results = await loadFavourites(user.uid);
      setFavourites(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load favourites.");
    } finally {
      setLoading(false);
    }
  }

  // RecipeCard already performs the Firestore delete itself when the
  // favourite button is toggled. This just keeps the local list in sync
  // afterwards — calling deleteFavourite again here would be a second,
  // redundant write against a document that's already gone.
  function syncAfterRemoval(recipeId: string) {
    setFavourites((prev) => prev.filter((r) => r.id !== recipeId));
  }

  useEffect(() => {
    loadUserFavourites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return { favourites, loading, error, syncAfterRemoval };
}

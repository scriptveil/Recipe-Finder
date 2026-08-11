import { addFavourite, getFavourites, removeFavourite } from "../../services/firebaseService";
import type { Recipe } from "../../types/Recipe";

export function loadFavourites(userId: string): Promise<Recipe[]> {
  return getFavourites(userId);
}

export function saveFavourite(userId: string, recipe: Recipe): Promise<void> {
  return addFavourite(userId, recipe);
}

export function deleteFavourite(userId: string, recipeId: string): Promise<void> {
  return removeFavourite(userId, recipeId);
}

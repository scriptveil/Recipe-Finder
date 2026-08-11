// Talks to TheMealDB (https://www.themealdb.com/api.php) — a free public
// recipe API that needs no API key for the "1" test account tier.
// This file ONLY fetches and normalizes data. No React, no state.
import type { MealDbSearchResponse, RawMealDbRecipe, Recipe } from "../types/Recipe";

const API_BASE = "https://www.themealdb.com/api/json/v1/1";

function normalizeRecipe(raw: RawMealDbRecipe): Recipe {
  const ingredients: string[] = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = raw[`strIngredient${i}`];
    const measure = raw[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      const measureText = measure && measure.trim() ? measure.trim() : "";
      ingredients.push(measureText ? `${measureText} ${ingredient.trim()}` : ingredient.trim());
    }
  }

  return {
    id: raw.idMeal,
    title: raw.strMeal,
    category: raw.strCategory,
    area: raw.strArea,
    thumbnail: raw.strMealThumb,
    instructions: raw.strInstructions,
    ingredients,
  };
}

export async function searchRecipes(query: string): Promise<Recipe[]> {
  const response = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`);

  if (!response.ok) {
    throw new Error(`Recipe search failed with status ${response.status}`);
  }

  const data: MealDbSearchResponse = await response.json();

  if (!data.meals) {
    return [];
  }

  return data.meals.map(normalizeRecipe);
}

export async function getRandomRecipe(): Promise<Recipe | null> {
  const response = await fetch(`${API_BASE}/random.php`);

  if (!response.ok) {
    throw new Error(`Random recipe request failed with status ${response.status}`);
  }

  const data: MealDbSearchResponse = await response.json();
  if (!data.meals || data.meals.length === 0) {
    return null;
  }

  return normalizeRecipe(data.meals[0]);
}

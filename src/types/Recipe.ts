// Shape used throughout the app (UI + Firestore favourites).
// This is our own normalized shape — NOT a 1:1 copy of TheMealDB's raw fields.
export interface Recipe {
  id: string; // TheMealDB "idMeal"
  title: string; // "strMeal"
  category: string; // "strCategory"
  area: string; // "strArea" (cuisine/region)
  thumbnail: string; // "strMealThumb"
  instructions: string; // "strInstructions"
  ingredients: string[]; // flattened from strIngredient1..20 + strMeasure1..20
}

// Raw shape returned by TheMealDB. The API returns ~40 optional
// strIngredient1..20 / strMeasure1..20 fields, so we type the known
// fields explicitly and fall back to a string-indexed signature for the rest.
export interface RawMealDbRecipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
  strInstructions: string;
  [key: string]: string | null | undefined;
}

export interface MealDbSearchResponse {
  meals: RawMealDbRecipe[] | null;
}

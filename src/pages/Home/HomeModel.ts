import { getRandomRecipe, searchRecipes } from "../../services/mealdbService";
import type { Recipe } from "../../types/Recipe";

export async function getRecipes(query: string): Promise<Recipe[]> {
  const cleaned = query.trim();
  if (cleaned.length < 2) {
    throw new Error("Type at least 2 characters to search.");
  }
  return searchRecipes(cleaned);
}

// TheMealDB's random.php returns one recipe per call and can repeat, so we
// fire several requests in parallel and de-duplicate by id.
export async function initialRecipes(count = 12): Promise<Recipe[]> {
  const requests = Array.from({ length: count + 4 }, () => getRandomRecipe());
  const results = await Promise.all(requests);

  const seen = new Set<string>();
  const unique: Recipe[] = [];
  for (const recipe of results) {
    if (recipe && !seen.has(recipe.id)) {
      seen.add(recipe.id);
      unique.push(recipe);
    }
  }
  return unique.slice(0, count);
}

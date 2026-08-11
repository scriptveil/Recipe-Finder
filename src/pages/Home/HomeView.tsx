import { useHomeViewModel } from "./useHomeViewModel";
import RecipeCard from "../../components/RecipeCard/RecipeCard";
import "./Home.css";

interface HomeViewProps {
  searchQuery: string;
}

export default function HomeView({ searchQuery }: HomeViewProps) {
  const { recipes, loading, error, hasSearched } = useHomeViewModel(searchQuery);

  return (
    <div className="home-view">
      <h1>{hasSearched ? `Results for "${searchQuery}"` : "Something to cook today"}</h1>

      {loading && <p className="home-status">Loading recipes…</p>}
      {error && <p className="home-status home-status--error">{error}</p>}
      {!loading && !error && recipes.length === 0 && (
        <p className="home-status">No recipes found. Try a different search.</p>
      )}

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}

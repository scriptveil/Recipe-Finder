import { useFavouritesViewModel } from "./useFavouritesViewModel";
import RecipeCard from "../../components/RecipeCard/RecipeCard";
import "../Home/Home.css";

export default function FavouritesView() {
  const { favourites, loading, error, syncAfterRemoval } = useFavouritesViewModel();

  return (
    <div className="home-view">
      <h1>Your favourite recipes</h1>

      {loading && <p className="home-status">Loading your favourites…</p>}
      {error && <p className="home-status home-status--error">{error}</p>}
      {!loading && !error && favourites.length === 0 && (
        <p className="home-status">
          No favourites yet — head back to the home page and tap ♡ Save on a recipe you like.
        </p>
      )}

      <div className="recipe-grid">
        {favourites.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isFavourite
            onFavouriteChange={() => syncAfterRemoval(recipe.id)}
          />
        ))}
      </div>
    </div>
  );
}

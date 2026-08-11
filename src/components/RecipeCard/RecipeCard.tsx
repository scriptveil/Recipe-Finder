import { useNavigate } from "react-router-dom";
import { useState } from "react";
import type { Recipe } from "../../types/Recipe";
import { useAuth } from "../../context/AuthContext";
import { addFavourite, removeFavourite } from "../../services/firebaseService";
import "./RecipeCard.css";

interface RecipeCardProps {
  recipe: Recipe;
  isFavourite?: boolean;
  onFavouriteChange?: () => void;
}

export default function RecipeCard({ recipe, isFavourite = false, onFavouriteChange }: RecipeCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  async function handleFavouriteClick() {
    // Manual fix: an unauthenticated click used to fail silently against
    // Firestore's security rules. Now we redirect to /auth instead.
    if (!user) {
      navigate("/auth");
      return;
    }

    setSaving(true);
    try {
      if (isFavourite) {
        await removeFavourite(user.uid, recipe.id);
      } else {
        await addFavourite(user.uid, recipe);
      }
      onFavouriteChange?.();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="recipe-card">
      <img src={recipe.thumbnail} alt={recipe.title} className="recipe-card__image" loading="lazy" />
      <div className="recipe-card__body">
        <h3 className="recipe-card__title">{recipe.title}</h3>
        <p className="recipe-card__meta">
          {recipe.category} · {recipe.area}
        </p>
        <button
          className={`recipe-card__fav ${isFavourite ? "recipe-card__fav--active" : ""}`}
          onClick={handleFavouriteClick}
          disabled={saving}
        >
          {isFavourite ? "♥ Saved" : "♡ Save"}
        </button>
      </div>
    </article>
  );
}

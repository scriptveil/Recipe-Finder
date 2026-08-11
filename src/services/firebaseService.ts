// Initializes Firebase and holds all direct Firestore reads/writes for
// favourites. Nothing outside this file should import "firebase/*" directly.
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  setDoc,
} from "firebase/firestore";
import type { Recipe } from "../types/Recipe";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Favourites are stored per-user: users/{userId}/favourites/{recipeId}
function favouritesCollection(userId: string) {
  return collection(db, "users", userId, "favourites");
}

export async function addFavourite(userId: string, recipe: Recipe): Promise<void> {
  if (!userId) throw new Error("Cannot save a favourite without a signed-in user.");
  try {
    await setDoc(doc(favouritesCollection(userId), recipe.id), recipe);
  } catch (err) {
    throw new Error("Could not save this recipe to favourites. Please try again.");
  }
}

export async function removeFavourite(userId: string, recipeId: string): Promise<void> {
  if (!userId) throw new Error("Cannot remove a favourite without a signed-in user.");
  try {
    await deleteDoc(doc(favouritesCollection(userId), recipeId));
  } catch (err) {
    throw new Error("Could not remove this recipe from favourites. Please try again.");
  }
}

export async function getFavourites(userId: string): Promise<Recipe[]> {
  if (!userId) throw new Error("Cannot load favourites without a signed-in user.");
  try {
    const snapshot = await getDocs(favouritesCollection(userId));
    return snapshot.docs.map((d) => d.data() as Recipe);
  } catch (err) {
    throw new Error("Could not load your favourites. Please try again.");
  }
}

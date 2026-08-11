# Manual improvements, corrections, and refactoring

Concrete before/after examples of places where the AI-generated first draft
was wrong, awkward, or just not quite right for this app, and what I changed
after reviewing it.

---

## 1. Double-delete bug in the favourites view-model

**What AI generated** (`useFavouritesViewModel.ts`), after asking for a
`removeMovie(imdbID)`-style function adapted to recipes:

```ts
async function removeMovie(recipeId: string) {
  if (!user) return;
  try {
    await deleteFavourite(user.uid, recipeId);
    setFavourites((prev) => prev.filter((r) => r.id !== recipeId));
  } catch (err) {
    setError(err instanceof Error ? err.message : "Could not remove this recipe.");
  }
}
```

This looked completely reasonable on its own. The bug only showed up when I
traced how it's actually called: `FavouritesView` renders each favourite as
a `RecipeCard`, and `RecipeCard`'s own favourite button **already calls
`removeFavourite` against Firestore directly** when toggled (that's how the
Home screen's card works too — it has to do the Firestore write itself,
since Home doesn't own a list of favourites to filter).

So the actual click path was:
1. `RecipeCard` toggles → calls `removeFavourite(user.uid, recipe.id)` (delete #1)
2. `RecipeCard` calls `onFavouriteChange()`
3. `FavouritesView` was wired to call `removeMovie(recipe.id)` → calls
   `deleteFavourite(user.uid, recipe.id)` again (delete #2, against a
   document that's already gone)

The second call doesn't throw (deleting a non-existent Firestore doc is a
no-op), so nothing visibly broke — it just did a pointless redundant write
every single time. This is exactly the kind of bug that's invisible from
reading one file in isolation and only shows up by tracing data flow across
files, which is why I flagged it in `AI_ASSISTANCE.md` as something a human
review step actually caught, not something AI self-corrected.

**Fix** — the parent should only ever sync its local list, never call
Firestore a second time:

```ts
// RecipeCard already performs the Firestore delete itself when the
// favourite button is toggled. This just keeps the local list in sync
// afterwards — calling deleteFavourite again here would be a second,
// redundant write against a document that's already gone.
function syncAfterRemoval(recipeId: string) {
  setFavourites((prev) => prev.filter((r) => r.id !== recipeId));
}
```

And removed the now-unused `deleteFavourite` import from the view-model
file, since the hook no longer talks to Firestore directly for removal.

---

## 2. Leftover naming from the reference domain

Because I was deliberately reusing the *pattern* from a movie-search
reference app, the first draft of `useFavouritesViewModel.ts` came back with
function names still called `loadMovies()` and `removeMovie()` — an artifact
of the AI pattern-matching the prompt structure to the reference app's
vocabulary rather than this app's actual domain (recipes). Left alone, this
is the kind of thing that quietly rots into confusing code: a `removeMovie`
function that removes a recipe is a landmine for the next person reading it.

Renamed:

```diff
- async function loadMovies() {
+ async function loadUserFavourites() {

- async function removeMovie(recipeId: string) {
+ function syncAfterRemoval(recipeId: string) {   // also fixed per #1 above
```

and updated the `useEffect` and the hook's return object to match.

---

## 3. `RawMealDbRecipe` typed with an invalid TypeScript feature

First attempt at typing TheMealDB's raw response used template-literal
index signatures to type the `strIngredient1`..`strIngredient20` /
`strMeasure1`..`strMeasure20` fields precisely:

```ts
export interface RawMealDbRecipe {
  idMeal: string;
  // ...
  [key: `strIngredient${number}`]: string | null | undefined;
  [key: `strMeasure${number}`]: string | null | undefined;
}
```

This doesn't compile — TypeScript doesn't support multiple template-literal
index signatures on the same interface, and `tsc --noEmit` failed on it
immediately. Simplified to a plain string index signature, which is honest
about the fact that we're reading ~40 loosely-typed fields from a
third-party API and narrowing them ourselves in `normalizeRecipe`:

```ts
export interface RawMealDbRecipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
  strInstructions: string;
  [key: string]: string | null | undefined;
}
```

Caught by actually running `npx tsc --noEmit` rather than assuming
generated TypeScript compiles — it's cheap to check and this would have
been an immediate build failure for anyone cloning the repo.

---

## 4. Search-clearing bug (behavioural, not just cosmetic)

Reported as a symptom prompt (see `PROMPTS.md`, section 8): searching for a
recipe and then clearing the search box left the grid empty instead of
falling back to the random recipes shown on first load. The root cause was
that `useHomeViewModel`'s effect on `searchQuery` only had a branch for "run
a search," with nothing handling the empty-string case once a search had
already happened. Fixed by tracking a `hasSearched` flag and reloading
random recipes when the query is cleared after a prior search:

```ts
useEffect(() => {
  if (searchQuery.trim().length >= 2) {
    runSearch(searchQuery);
  } else if (hasSearched) {
    loadRandomRecipes();
  }
}, [searchQuery]);
```

This is a case where describing the *symptom* ("clearing the search leaves
an empty grid") rather than prescribing the fix got a better result than
guessing at the implementation myself — but I still verified the fix by
reading through the state transitions rather than taking it on faith.

---

## 5. Scope decision: left the Firebase bundle-size warning alone

`npm run build` reports a ~776 KB (233 KB gzipped) main chunk, largely from
the full Firebase SDK. I considered asking AI to fix this with dynamic
`import()` and code-splitting `firebase/app` / `firebase/auth` /
`firebase/firestore`, but decided against it: for an assignment-scale app
this is a well-understood, low-priority trade-off, and taking the AI up on
an "optimize this" prompt here would have pulled in lazy-loading complexity
and async-boundary edge cases that aren't worth the risk for what this
project needs to demonstrate. Noted here instead of silently fixed, since
knowing when *not* to take a suggested improvement is itself part of
reviewing AI output rather than just accepting it.

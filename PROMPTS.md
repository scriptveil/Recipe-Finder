# Build prompts

Recipe Finder — built with Vite, React, TypeScript, MVVM, TheMealDB API,
Firebase Auth, and Firestore. Prompts are listed in the order they were
actually used, following the same stage-by-stage structure demonstrated in
the mentor session: scaffold empty → service → model → view-model → view,
one screen at a time, rather than asking for the whole app at once.

## 1. Project setup

**Initialize app**
> Initialize a new React app with Vite and TypeScript. Functional components
> only. No UI library. Don't add any recipe functionality yet.

**Clean the starter**
> Strip out all default Vite boilerplate — the counter, the logos, the demo
> CSS. Leave a minimal empty App component that compiles.

## 2. Header

**Create Header**
> Create a reusable Header component with: a Home link, a Favourites link,
> and a search input. Use React Router links. Don't wire the search input to
> any logic yet, and don't build the Home or Favourites screens yet.

**Style it**
> Add styling to the header — sticky top bar, nav links on the left, search
> in the middle, account info on the right.

## 3. Home MVVM skeleton

> Create the empty MVVM file structure for the Home screen:
> `pages/Home/HomeModel.ts`, `pages/Home/useHomeViewModel.ts`,
> `pages/Home/HomeView.tsx`. Minimal placeholder exports only, just enough
> for the app to compile. No API calls, no state, no UI yet.

## 4. Favourites MVVM skeleton

> Same thing for Favourites: `FavouritesModel.ts`, `useFavouritesViewModel.ts`,
> `FavouritesView.tsx` as empty placeholders. No Firebase yet.

## 5. Recipe API service

**Empty file first**
> Create `src/services/mealdbService.ts` with a comment describing what it
> will do (talk to TheMealDB search API). Don't implement the request yet.

**Implement search**
> Implement `searchRecipes(query: string): Promise<Recipe[]>` in
> `mealdbService.ts`. Use TheMealDB's `search.php?s=` endpoint (no API key
> needed, use the shared test key "1"). Normalize the raw response — which
> has ~40 optional `strIngredientN` / `strMeasureN` fields — into a flat
> `ingredients: string[]` on our own `Recipe` type. Throw a readable error on
> a failed request. No React hooks, no component state in this file.

## 6. Home model, view-model, view

**HomeModel**
> Implement `HomeModel.ts`. Add `getRecipes(query)` that trims the query,
> requires at least 2 characters, and calls `searchRecipes`. No hooks, no
> direct fetch calls here — only through the service.

**useHomeViewModel**
> Implement the `useHomeViewModel` hook. Manage `recipes`, `loading`, `error`
> with `useState`. Add a `runSearch` function that sets loading, clears the
> previous error, calls `HomeModel.getRecipes`, and stores the result or the
> error message.

**HomeView**
> Implement `HomeView.tsx`. Use the hook, show a loading message while
> `loading` is true, an error message when `error` is set, and render the
> recipe list. Don't call fetch or import the service directly.

**Wire it to the Header's search box instead of a local one**
> We already have a search input in the Header — Home shouldn't have its own.
> Lift `searchQuery` up to `App`, pass it down to both `Header` and
> `HomeView` as a prop, and have the Home view-model react to it.

**Random recipes on load**
> Add an `initialRecipes()` function to `HomeModel` that loads a batch of
> random recipes when the Home screen first opens, using TheMealDB's
> `random.php` endpoint. It only returns one recipe per call and can repeat,
> so fire several requests in parallel with `Promise.all`, de-duplicate by
> `id`, and return a fixed-size unique list.

## 7. RecipeCard

> Create a reusable, presentational `RecipeCard` component. Props: a single
> `Recipe`. Show the thumbnail, title, category, and area. Add a favourite
> button but don't connect it to Firebase yet. No API calls inside this
> component.

## 8. Bugfix — clearing the search doesn't restore random recipes

> When I search for something and then clear the search box, the grid stays
> empty instead of going back to the random recipes it showed at first. Fix
> the view-model so clearing search re-triggers the random-recipes load.

## 9. Firebase setup

**Configure Firebase**
> Create `src/services/firebaseService.ts`. Initialize Firebase from Vite env
> variables, export `auth` (via `getAuth`) and `db` (via `getFirestore`).
> Don't add any favourites logic yet, don't touch the UI.

**Favourites functions**
> Add `addFavourite`, `removeFavourite`, and `getFavourites` to
> `firebaseService.ts`, using Firestore. Use the recipe's `id` as the
> document id. Keep all Firestore calls inside this file. Throw readable
> errors on failure. No hooks, no UI here.

**FavouritesModel**
> Implement `FavouritesModel.ts` as a thin wrapper around the three
> `firebaseService` functions above — nothing calls Firebase directly except
> through this model.

**useFavouritesViewModel**
> Implement the hook: `favourites`, `loading`, `error` state, a
> `loadUserFavourites()` that runs in a `useEffect` on mount (and whenever the
> signed-in user changes), and a way to update local state after a favourite
> is removed.

**FavouritesView**
> Implement the view: loading/error/empty states, render favourites with
> `RecipeCard`, let the user remove one.

**Connect the favourite button**
> Wire the favourite button on `RecipeCard` to actually call
> `addFavourite` / `removeFavourite` and toggle between "Save" and "Saved".

## 10. Authentication

**authService**
> Create `src/services/authService.ts` wrapping Firebase Auth:
> `registerUser`, `loginUser`, `logoutUser`, and
> `subscribeToAuthChanges(callback)` built on `onAuthStateChanged`. Convert
> Firebase error codes into plain-English messages. No hooks, no JSX.

**Auth MVVM skeleton, then AuthModel / useAuthViewModel / AuthView**
> Same MVVM pattern as Home and Favourites: empty skeleton first, then
> `AuthModel.ts` with `register`/`login` (trims + validates email/password
> before calling the service), `useAuthViewModel.ts` managing
> `email`/`password`/`mode`/`loading`/`error` plus `handleSubmit` and
> `toggleMode`, then `AuthView.tsx` with a controlled form that switches
> between "Login" and "Create Account".

**AuthContext**
> Create a global `AuthContext` using `subscribeToAuthChanges`. Expose
> `user`, `authLoading`, and `logout`. Wrap the app in an `AuthProvider`.
> Unsubscribe on unmount.

## 11. Routing and auth UX

> Set up routes: `/` (Home, public), `/auth` (redirect to `/` if already
> logged in), `/favourites` (protected — redirect to `/auth` if signed out).
> Keep the Header visible on every route.

**Redirect unauthenticated favourite clicks**
> If someone who isn't signed in clicks the favourite button, redirect them
> to `/auth` instead of failing silently against Firestore's security rules.

## 12. Documentation

> Write me a README that explains the stack, the MVVM structure, and how to
> run the project locally with my own Firebase config.

# Recipe Finder

A small React + TypeScript app for browsing and saving recipes, built as an
independent follow-up to the "AI as a development assistant" mentor session
(Ishak's Internship-React-Session, which built a Movie Search app on the same
architecture: Vite + React + TypeScript, MVVM, a public data API, and Firebase
Auth/Firestore for a per-user favourites list).

This app deliberately uses the same **shape** — MVVM structure, a free public
API, Firebase auth + favourites, protected routes — on a **different domain**
(recipes instead of movies, TheMealDB instead of OMDb), built independently
rather than copied.

## Stack

- Vite + React + TypeScript
- React Router (routing, protected routes)
- [TheMealDB](https://www.themealdb.com/api.php) — free public recipe API, no key required
- Firebase Authentication (email/password) + Firestore (per-user favourites)

## Architecture (MVVM)

Each screen is split into three files:

```
pages/Home/
  HomeModel.ts          — plain functions: validation, API calls, no React
  useHomeViewModel.ts   — React hook: state + effects, calls the Model
  HomeView.tsx           — JSX only, calls the hook, renders the result
```

The same pattern repeats for `Favourites` and `Auth`. Direct calls to
`fetch` or the Firebase SDK only ever happen inside `src/services/*` —
everything else goes through a Model.

```
src/
  services/        mealdbService.ts, firebaseService.ts, authService.ts
  context/         AuthContext.tsx (global auth state)
  components/      Header, RecipeCard, ProtectedRoute
  pages/           Home, Favourites, Auth  (each Model / ViewModel / View)
  types/           Recipe.ts
```

## Running it

```bash
npm install
cp .env.example .env      # then fill in your own Firebase project config
npm run dev
```

TheMealDB needs no API key. Firebase does — create a free project at
[console.firebase.google.com](https://console.firebase.google.com), enable
**Authentication → Email/Password** and **Firestore Database**, then copy
your web app config into `.env`.

## Docs for this assignment

- [`PROMPTS.md`](./PROMPTS.md) — the prompts used to build this app, in order
- [`AI_ASSISTANCE.md`](./AI_ASSISTANCE.md) — how AI helped at each stage
- [`IMPROVEMENTS.md`](./IMPROVEMENTS.md) — specific bugs/awkward code I caught
  and fixed after reviewing the AI-generated output
"# Recipe-Finder" 

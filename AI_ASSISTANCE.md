# How AI assisted throughout the implementation

## Scaffolding, one thin layer at a time

Rather than asking for "a recipe app" in one shot, each screen was built the
same way the mentor session demonstrated: an empty MVVM skeleton first (so
the project always compiled), then the service, then the Model, then the
view-model hook, then the View — each as its own prompt. This kept every AI
response small enough to actually read and verify before moving on, and made
it obvious which layer a bug lived in when something broke.

## Boilerplate and repetitive plumbing

AI was most useful for the parts that are genuinely mechanical: wiring up
`useState`/`useEffect` skeletons, Firebase SDK initialization, typing the
`RawMealDbRecipe` shape from TheMealDB's slightly awkward "20 numbered
ingredient fields" response format, and generating the readable-error mapping
for Firebase Auth's error codes (`auth/invalid-credential` →
"Incorrect email or password.", etc.). None of this is hard, but writing it
by hand is slow and error-prone to copy correctly.

## Working through the MVVM discipline

Because every prompt explicitly said things like "don't call fetch directly"
or "no React hooks in this file," AI stayed inside the architecture instead
of quietly collapsing everything into one big component — which is what
happens by default if you just ask for "a recipe search feature." Enforcing
the boundary through the prompt, rather than fixing it after the fact, saved
a lot of later untangling.

## Debugging by describing symptoms, not asking for a rewrite

The "clearing the search box doesn't restore random recipes" bug (see
`IMPROVEMENTS.md`) was reported to the AI as an observed symptom, not a
diagnosis. That's closer to how the mentor session used AI for debugging —
describe what's wrong, let it find the cause, then read the fix rather than
accepting it blindly.

## Where AI was *not* a substitute for understanding the code

A few things only came from actually reading what was generated, not from
asking AI to check its own work:

- The double-delete bug in the favourites view-model (see
  `IMPROVEMENTS.md`) — the generated code was internally consistent and
  "looked" correct, so it wouldn't have been caught without tracing the data
  flow between `RecipeCard` and `FavouritesView` by hand.
- Deciding *not* to ask AI to fix the ~230KB gzipped bundle size warning from
  `firebase`'s full SDK, and instead just noting it as a known trade-off for
  a small assignment app — the AI would have happily done a large,
  scope-creeping refactor (lazy-loading, code-splitting) that wasn't worth it
  here.
- Renaming `useFavouritesViewModel`'s originally-generated `loadMovies` /
  `removeMovie` naming (an artifact of adapting the pattern from the
  reference movie app) to match this app's actual domain.

The overall split: AI was fastest at producing correct-looking first drafts
of well-specified, mechanical code; a human reviewing the data flow between
files was still necessary to catch the one real logic bug and the several
small consistency issues below.

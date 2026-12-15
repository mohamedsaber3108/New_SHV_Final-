/**
 * True while the pre-rendered HTML is being produced (build) or hydrated (first load in the browser).
 * Components use it to render the same first frame on both sides, so React finds no mismatch.
 */
export const boot = { hydrating: false };

/** Skip entry animations that would hide pre-rendered content (it is already visible). */
export const skipEntryAnimation = () => import.meta.env.SSR || boot.hydrating;

/**
 * True only during the very first hydration pass (set by main.tsx, cleared once the hydrated tree has
 * committed). The first page is then rendered without its Suspense boundary: React hydrates a boundary
 * lazily, and any state update from the providers above it (auth, theme, data) before it finishes makes
 * React throw error #421 and re-render the page from scratch.
 */
export const firstPass = { active: false };

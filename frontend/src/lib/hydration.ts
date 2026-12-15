/**
 * True while the pre-rendered HTML is being produced (build) or hydrated (first load in the browser).
 * Components use it to render the same first frame on both sides, so React finds no mismatch.
 */
export const boot = { hydrating: false };

/** Skip entry animations that would hide pre-rendered content (it is already visible). */
export const skipEntryAnimation = () => import.meta.env.SSR || boot.hydrating;

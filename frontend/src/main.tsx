import { createRoot, hydrateRoot } from "react-dom/client";
import App, { preloadRoute } from "./App.tsx";
import { boot } from "./lib/hydration";
import "./index.css";

const container = document.getElementById("root")!;
const path = window.location.pathname.replace(/\/+$/, "") || "/";

// Pre-rendered pages (scripts/prerender.mjs) are English and expect no animation preferences.
// Anything else (Arabic, reduced motion, a query string, another route) starts from scratch.
const wantsReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let isArabic = false;
try {
  isArabic = localStorage.getItem("shv-lang") === "ar";
} catch {
  /* storage blocked: English */
}
const canHydrate =
  container.dataset.prerendered === path && !window.location.search && !isArabic && !wantsReducedMotion;

if (canHydrate) {
  boot.hydrating = true;
  // Load this page's code first, so hydration attaches to the existing HTML instead of showing a fallback.
  preloadRoute(path)
    .catch(() => undefined)
    .then(() => {
      hydrateRoot(container, <App />);
      window.setTimeout(() => { boot.hydrating = false; }, 3000);
    });
} else {
  createRoot(container).render(<App />);
}

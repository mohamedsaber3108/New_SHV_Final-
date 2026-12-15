import { startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { notifyManager } from "@tanstack/react-query";
import App, { preloadRoute } from "./App.tsx";
import { boot, firstPass } from "./lib/hydration";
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
  // Data that arrives while React is still hydrating must not interrupt it (React error #421).
  // Delivering query updates as transitions lets React finish hydrating first, then apply them.
  notifyManager.setNotifyFunction((fn) => startTransition(fn));
  // Load this page's code first, so hydration attaches to the existing HTML instead of showing a fallback.
  preloadRoute(path)
    .catch(() => undefined)
    .then(() => {
      firstPass.active = true;
      hydrateRoot(container, <App />);
      window.setTimeout(() => {
        boot.hydrating = false;
        notifyManager.setNotifyFunction((fn) => fn());
      }, 3000);
    });
} else {
  createRoot(container).render(<App />);
}

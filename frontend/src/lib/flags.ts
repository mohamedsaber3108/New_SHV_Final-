/** Feature flags, read once from Vite env. Everything is off unless the variable is exactly "true". */
export const flags = {
  /** Phase 2 startup dashboard: programs, activation, milestones, cohort. */
  dashboardV2: import.meta.env.VITE_FEATURE_DASHBOARD_V2 === "true",
};

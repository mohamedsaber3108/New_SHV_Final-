/** Feature flags, read once from Vite env. Everything is off unless the variable is exactly "true". */
export const flags = {
  /** Phase 2 startup dashboard: programs, activation, milestones, cohort. */
  dashboardV2: import.meta.env.VITE_FEATURE_DASHBOARD_V2 === "true",
  /** "Continue with Google". Turn on only after GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set in the backend. */
  googleAuth: import.meta.env.VITE_FEATURE_GOOGLE_AUTH === "true",
  /** "Forgot password?" link on sign-in. Turn on once the backend sends real email (EMAIL_HOST set). */
  passwordReset: import.meta.env.VITE_FEATURE_PASSWORD_RESET === "true",
};

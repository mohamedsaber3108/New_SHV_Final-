import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import AuthVisualPanel from "@/components/auth/AuthVisualPanel";
import ShvMark from "@/components/ShvMark";

/** Page frame shared by sign-in and sign-up: logo, a form card and the brand panel (large screens).
 *  Layout already provides <main id="main">, so this is a plain div (no nested main). */
const AuthShell = ({ children }: { children: ReactNode }) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div className="flex flex-col bg-surface px-5 py-8 sm:px-10 md:px-16 md:py-10">
      <Link
        to="/"
        dir="ltr"
        className="btn-press mb-8 flex w-fit items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ShvMark />
        <span className="font-display font-bold text-foreground">SHV</span>
      </Link>
      <div className="my-auto w-full max-w-md mx-auto rounded-2xl border border-border bg-card p-6 sm:p-8">{children}</div>
    </div>
    <AuthVisualPanel />
  </div>
);

export default AuthShell;

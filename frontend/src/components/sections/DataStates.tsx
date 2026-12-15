import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { useT } from "@/i18n";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Placeholder cards while a list loads. Announced once as a busy status; the pulse stops under reduced motion. */
export const CardsSkeleton = ({ count = 3, className = "grid gap-6 md:grid-cols-2 lg:grid-cols-3" }: { count?: number; className?: string }) => {
  const t = useT();
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("common.loading")}</span>
      <div aria-hidden="true" className={className}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border border-border bg-card motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
};

/** A failed request. It never reads as "nothing here": it says so and offers a retry. */
export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => {
  const t = useT();
  return (
    <div role="alert" className="max-w-xl rounded-2xl border border-destructive/40 bg-card p-6">
      <p className="font-body text-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className={`btn-press mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-primary/40 px-5 py-2.5 font-body text-sm font-medium text-primary transition-colors hover:bg-primary/10 ${focus}`}
      >
        <RefreshCw size={14} aria-hidden="true" /> {t("common.retry")}
      </button>
    </div>
  );
};

/** Nothing published yet: one line and one next step. */
export const EmptyState = ({ message, action }: { message: string; action?: { label: string; to: string } }) => (
  <div className="max-w-xl rounded-2xl border border-dashed border-border bg-card/50 p-6">
    <p className="font-body text-text-secondary">{message}</p>
    {action && (
      <Link
        to={action.to}
        className={`btn-press mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 ${focus}`}
      >
        {action.label}
      </Link>
    )}
  </div>
);

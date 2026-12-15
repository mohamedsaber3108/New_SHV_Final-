import type { ElementType, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/i18n";

/** Shared loading / error / empty blocks for every dashboard panel. */

export const btnPrimary =
  "btn-press inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const btnOutline =
  "btn-press inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-primary/40 px-5 py-2.5 font-body text-sm text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Skeleton rows. The wrapper is the single live region; the pulse stops under reduced motion (see index.css). */
export const PanelLoading = ({ rows = 3 }: { rows?: number }) => {
  const t = useT();
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">{t("dash.loading")}</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} aria-hidden="true" className="h-20 w-full rounded-2xl motion-reduce:animate-none" />
      ))}
    </div>
  );
};

export const PanelError = ({ onRetry, title, body }: { onRetry: () => void; title?: string; body?: string }) => {
  const t = useT();
  return (
    <div role="alert" className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <AlertTriangle size={36} aria-hidden="true" className="mx-auto mb-4 text-destructive" />
      <h2 className="mb-2 font-display text-xl font-bold text-foreground">{title ?? t("dash.loadErrorTitle")}</h2>
      <p className="mx-auto mb-6 max-w-md font-body text-sm text-text-secondary">{body ?? t("dash.loadErrorBody")}</p>
      <button type="button" onClick={onRetry} className={btnOutline}>{t("common.retry")}</button>
    </div>
  );
};

export const PanelEmpty = ({ icon: Icon, title, body, children }: { icon: ElementType; title: string; body?: string; children?: ReactNode }) => (
  <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
    <Icon size={36} aria-hidden="true" className="mx-auto mb-4 text-text-secondary" />
    <h2 className="mb-2 font-display text-lg font-bold text-foreground">{title}</h2>
    {body && <p className="mx-auto mb-6 max-w-md font-body text-sm text-text-secondary">{body}</p>}
    {children}
  </div>
);

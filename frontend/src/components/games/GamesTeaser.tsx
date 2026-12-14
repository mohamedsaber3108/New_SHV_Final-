import { Link } from "react-router-dom";
import { Gamepad2 } from "lucide-react";

interface GamesTeaserProps {
  title: string;
  body: string;
  badge: string;
  cta: string;
  to?: string;
}

/** Light "coming 2027" band for the home page. */
const GamesTeaser = ({ title, body, badge, cta, to = "/games#interest" }: GamesTeaserProps) => (
  <section className="relative z-10 py-16 md:py-20" aria-labelledby="games-teaser-title">
    <div className="container mx-auto px-6">
      <div className="card-lift relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-border bg-surface p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Gamepad2 size={24} /></span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-primary">{badge}</p>
            <h2 id="games-teaser-title" className="mt-1 font-display text-2xl font-semibold text-foreground">
              {title}
            </h2>
            <p className="mt-2 max-w-xl font-body text-sm leading-relaxed text-text-secondary">{body}</p>
          </div>
        </div>
        <Link
          to={to}
          className="btn-press shrink-0 self-start rounded-lg border border-primary/40 px-5 py-2.5 font-body text-sm text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:self-auto"
        >
          {cta}
        </Link>
      </div>
    </div>
  </section>
);

export default GamesTeaser;

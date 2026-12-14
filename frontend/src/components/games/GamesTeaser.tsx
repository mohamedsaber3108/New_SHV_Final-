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
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <Gamepad2 size={28} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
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
          className="shrink-0 self-start rounded-lg border border-primary/40 px-5 py-2.5 font-body text-sm text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:self-auto"
        >
          {cta}
        </Link>
      </div>
    </div>
  </section>
);

export default GamesTeaser;

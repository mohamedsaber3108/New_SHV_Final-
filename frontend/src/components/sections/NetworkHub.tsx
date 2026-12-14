import ShvMark from "@/components/ShvMark";

interface NetworkHubProps {
  labels: { vendors: string; partners: string; distributors: string; startups: string };
}

/* Node spots in percent of the box. The lines are drawn in a 100x100 SVG, the labels in HTML,
   so Arabic text keeps its own direction. */
const NODES = [
  { key: "vendors", x: 18, y: 18 },
  { key: "partners", x: 82, y: 18 },
  { key: "distributors", x: 18, y: 82 },
  { key: "startups", x: 82, y: 82 },
] as const;

/** Decorative picture of who meets through SHV. Screen readers get the list instead. */
const NetworkHub = ({ labels }: NetworkHubProps) => (
  <div className="relative mx-auto aspect-square w-full max-w-md">
    <ul className="sr-only">
      {NODES.map((n) => (
        <li key={n.key}>{labels[n.key]}</li>
      ))}
    </ul>

    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-[22%] rounded-full bg-primary/10 blur-3xl" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="34" fill="none" stroke="hsl(var(--primary) / 0.12)" strokeWidth="0.3" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="hsl(var(--primary) / 0.08)" strokeWidth="0.3" />
        {NODES.map((n, i) => (
          <g key={n.key}>
            <line x1="50" y1="50" x2={n.x} y2={n.y} stroke="hsl(var(--primary) / 0.18)" strokeWidth="0.4" />
            <line
              x1="50" y1="50" x2={n.x} y2={n.y}
              className="hub-flow"
              style={{ animationDelay: `${i * 0.6}s` }}
              stroke="hsl(var(--primary))" strokeWidth="0.6" strokeLinecap="round"
            />
          </g>
        ))}
      </svg>

      <div className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-primary/40 bg-card shadow-[0_0_40px_-6px_hsl(var(--primary)/0.5)]">
        <ShvMark size={40} />
      </div>

      {NODES.map((n, i) => (
        <div
          key={n.key}
          className="hub-node absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${i * 0.6}s` }}
        >
          <span className="block whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 font-body text-xs font-medium text-foreground shadow-sm">
            {labels[n.key]}
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default NetworkHub;

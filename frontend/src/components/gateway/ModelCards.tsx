export interface VendorModel {
  title: string;
  does: string;
  commercials: string;
}

/** The three ways vendors work with SHV. */
const ModelCards = ({ models, doesLabel, commercialsLabel }: { models: VendorModel[]; doesLabel: string; commercialsLabel: string }) => (
  <ul className="grid gap-6 md:grid-cols-3">
    {models.map((m) => (
      <li key={m.title} className="flex h-full flex-col card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
        <h3 className="font-display text-xl font-semibold text-foreground">{m.title}</h3>
        <dl className="mt-4 space-y-4 font-body text-sm leading-relaxed">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{doesLabel}</dt>
            <dd className="mt-1 text-foreground">{m.does}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{commercialsLabel}</dt>
            <dd className="mt-1 text-text-secondary">{m.commercials}</dd>
          </div>
        </dl>
      </li>
    ))}
  </ul>
);

export default ModelCards;

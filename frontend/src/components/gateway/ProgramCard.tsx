import type { Program } from "@/services/gateway";

const ProgramCard = ({ program }: { program: Program }) => (
  <article className="flex h-full flex-col card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
    <p className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{program.vendor}</p>
    <h3 className="mt-2 font-display text-xl font-semibold text-foreground">{program.name}</h3>
    <p className="mt-3 flex-1 font-body text-sm leading-relaxed text-text-secondary">{program.public_benefit}</p>
    {program.shv_role && (
      <p className="mt-4 border-t border-border pt-3 font-body text-xs text-text-secondary">{program.shv_role}</p>
    )}
  </article>
);

export default ProgramCard;

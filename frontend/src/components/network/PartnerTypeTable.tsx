export interface PartnerType {
  type: string;
  does: string;
  earns: string;
}

interface Props {
  types: PartnerType[];
  labels: { type: string; does: string; earns: string };
}

/** Four partner types: table from md up, cards on mobile. */
const PartnerTypeTable = ({ types, labels }: Props) => (
  <>
    <div className="hidden overflow-hidden rounded-xl border border-border md:block">
      <table className="w-full border-collapse font-body text-sm">
        <caption className="sr-only">{labels.type}</caption>
        <thead className="bg-surface text-text-secondary">
          <tr>
            <th scope="col" className="px-5 py-3 text-start font-medium">{labels.type}</th>
            <th scope="col" className="px-5 py-3 text-start font-medium">{labels.does}</th>
            <th scope="col" className="px-5 py-3 text-start font-medium">{labels.earns}</th>
          </tr>
        </thead>
        <tbody>
          {types.map((p) => (
            <tr key={p.type} className="border-t border-border bg-card align-top">
              <th scope="row" className="px-5 py-4 text-start font-display text-base font-semibold text-primary">{p.type}</th>
              <td className="px-5 py-4 text-foreground">{p.does}</td>
              <td className="px-5 py-4 text-text-secondary">{p.earns}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <ul className="grid gap-4 md:hidden">
      {types.map((p) => (
        <li key={p.type} className="card-lift scroll-rise rounded-2xl border border-border bg-card p-5">
          <h3 className="font-display text-lg font-semibold text-primary">{p.type}</h3>
          <dl className="mt-3 space-y-2 font-body text-sm">
            <div>
              <dt className="text-text-secondary">{labels.does}</dt>
              <dd className="text-foreground">{p.does}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">{labels.earns}</dt>
              <dd className="text-foreground">{p.earns}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  </>
);

export default PartnerTypeTable;

import type { Track } from "@/services/gateway";
import { useI18n } from "@/i18n";

/** Three tracks. A real table from md up, stacked cards below. Copy follows the language when translated. */
const TrackTable = ({ tracks }: { tracks: Track[] }) => {
  const { t, tOr } = useI18n();
  const row = (track: Track) => ({
    id: track.id,
    label: tOr(`gateway.tracks.${track.id}.label`, track.label),
    gives: tOr(`gateway.tracks.${track.id}.gives`, track.gives),
    asks: tOr(`gateway.tracks.${track.id}.asks`, track.asks),
  });
  const rows = tracks.map(row);

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-border md:block">
        <table className="w-full border-collapse text-start font-body text-sm">
          <caption className="sr-only">{t("gateway.tracks.title")}</caption>
          <thead className="bg-surface text-text-secondary">
            <tr>
              <th scope="col" className="px-5 py-3 text-start font-medium">{t("gateway.tracks.track")}</th>
              <th scope="col" className="px-5 py-3 text-start font-medium">{t("gateway.tracks.youGet")}</th>
              <th scope="col" className="px-5 py-3 text-start font-medium">{t("gateway.tracks.youGive")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border bg-card">
                <th scope="row" className="px-5 py-4 text-start font-display text-base font-semibold text-primary">
                  {r.label}
                </th>
                <td className="px-5 py-4 text-foreground">{r.gives}</td>
                <td className="px-5 py-4 text-text-secondary">{r.asks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-4 md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="card-lift scroll-rise rounded-2xl border border-border bg-card p-5">
            <h3 className="font-display text-lg font-semibold text-primary">{r.label}</h3>
            <dl className="mt-3 space-y-2 font-body text-sm">
              <div>
                <dt className="text-text-secondary">{t("gateway.tracks.youGet")}</dt>
                <dd className="text-foreground">{r.gives}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">{t("gateway.tracks.youGive")}</dt>
                <dd className="text-foreground">{r.asks}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
};

export default TrackTable;

import { useT } from "@/i18n";
import ShvMark from "@/components/ShvMark";

/** Brand panel: the aurora glow, the SHV diamond and the site tagline. Decorative, no claims or figures. */
const AuthVisualPanel = () => {
  const t = useT();
  return (
    <aside className="relative hidden flex-col items-center justify-center overflow-hidden bg-background lg:flex">
      <div className="hero-aurora pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 px-12 text-center">
        <ShvMark size={96} className="mx-auto mb-8" />
        <p className="font-display text-2xl leading-relaxed text-foreground">{t("footer.tagline")}</p>
      </div>
    </aside>
  );
};

export default AuthVisualPanel;

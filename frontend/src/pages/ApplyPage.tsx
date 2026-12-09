import { useSearchParams } from "react-router-dom";
import SEO from "@/components/SEO";
import Section from "@/components/sections/Section";
import LeadForm from "@/components/forms/LeadForm";
import StartupApplication from "@/components/apply/StartupApplication";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/i18n";

const TYPES = ["startup", "vendor", "partner", "games"] as const;
type ApplyType = (typeof TYPES)[number];

const TRACKS = ["gateway", "paid", "portfolio"];

const isType = (v: string | null): v is ApplyType => !!v && (TYPES as readonly string[]).includes(v);

/** /apply?type=startup|vendor|partner|games — one page, four forms. `cohort` and `track` pre-fill the startup form. */
const ApplyPage = () => {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const raw = params.get("type");
  const type: ApplyType = isType(raw) ? raw : "startup";

  const select = (next: string) => {
    // Keep the URL shareable: switching tabs drops cohort/track, which only apply to the startup form.
    setParams(next === "startup" ? { type: next, ...(params.get("cohort") ? { cohort: params.get("cohort")! } : {}) } : { type: next }, { replace: true });
  };

  return (
    <div>
      <SEO title={t("apply.seo.title")} description={t("apply.seo.description")} path="/apply" />
      <Section>
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">{t("apply.title")}</h1>
          <p className="mt-3 font-body text-text-secondary">{t("apply.intro")}</p>

          <Tabs value={type} onValueChange={select} className="mt-8">
            <TabsList aria-label={t("apply.tabs.label")} className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
              {TYPES.map((k) => (
                <TabsTrigger key={k} value={k} className="py-2.5">
                  {t(`apply.tabs.${k}`)}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="startup" className="mt-8">
              <StartupApplication initialCohort={params.get("cohort") ?? ""} initialTrack={TRACKS.includes(params.get("track") ?? "") ? params.get("track")! : ""} />
            </TabsContent>
            {(["vendor", "partner", "games"] as const).map((k) => (
              <TabsContent key={k} value={k} className="mt-8">
                <p className="mb-6 font-body text-text-secondary">{t(`apply.panel.${k}`)}</p>
                <LeadForm type={k} />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </Section>
    </div>
  );
};

export default ApplyPage;

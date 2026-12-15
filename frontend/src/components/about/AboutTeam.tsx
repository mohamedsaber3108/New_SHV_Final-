import { Linkedin } from "lucide-react";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { useI18n } from "@/i18n";
import { localized, useTeam } from "@/services/content";

/** Team members published in the admin. Renders nothing until at least one is published. */
const AboutTeam = () => {
  const { t, lang } = useI18n();
  const { data: team = [] } = useTeam();
  if (team.length === 0) return null;

  return (
    <Section labelledBy="about-team">
      <SectionHeader title={<span id="about-team">{t("about.team")}</span>} />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m) => {
          const name = localized(lang, m.name, m.name_ar);
          return (
            <li key={m.name} className="flex flex-col card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
              {m.photo ? (
                <img src={m.photo} alt="" className="h-20 w-20 rounded-full object-cover" loading="lazy" />
              ) : (
                <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 font-display text-2xl font-bold text-primary">
                  {m.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </span>
              )}
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{name}</h3>
              <p className="font-body text-sm text-primary">{localized(lang, m.role, m.role_ar)}</p>
              {(m.bio || m.bio_ar) && (
                <p className="mt-3 flex-1 font-body text-sm leading-relaxed text-text-secondary">{localized(lang, m.bio, m.bio_ar)}</p>
              )}
              {m.linkedin && (
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="mt-4 text-text-secondary hover:text-primary">
                  <Linkedin size={18} aria-label={`${name} LinkedIn`} />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default AboutTeam;

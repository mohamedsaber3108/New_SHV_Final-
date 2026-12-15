import type { SiteEvent } from "@/services/content";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const compact = (iso: string) => iso.replace(/-/g, "");

/** shortcut: all-day events only, because the API stores a date and no time. Add DTSTART times if the API gains them. */
export const eventIcs = (e: SiteEvent, title: string, description: string): string => {
  const end = new Date(`${e.date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 1);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Start Hub Ventures//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.uuid}@shv`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${compact(e.date)}`,
    `DTEND;VALUE=DATE:${compact(end.toISOString().slice(0, 10))}`,
    `SUMMARY:${esc(title)}`,
    ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
    ...(description ? [`DESCRIPTION:${esc(description)}`] : []),
    ...(e.registration_url ? [`URL:${e.registration_url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
};

/** Whole minutes to read, from the real body length (about 200 words a minute). 0 when there is no body. */
export const readingMinutes = (body: string) => {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return words === 0 ? 0 : Math.max(1, Math.round(words / 200));
};

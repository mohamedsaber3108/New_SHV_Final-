import { useState } from "react";
import SEO from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays, MapPin, ExternalLink, ChevronDown, Send,
  Mic, Award, Heart, Sparkles, Globe,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type EventType = "Conference" | "Demo Day" | "Workshop" | "Summit" | "Meetup";
type SHVRole = "Investment Partner" | "Speaker" | "Sponsor" | "Host";

interface SHVEvent {
  title: string; date: string; location: string; flag?: string;
  type: EventType; role: SHVRole; desc: string; past?: boolean;
}

const typeGradients: Record<EventType, string> = {
  Conference: "from-cyan/15 to-purple/8", "Demo Day": "from-purple/15 to-cyan/8",
  Workshop: "from-purple/12 to-cyan/8", Summit: "from-cyan/20 to-purple/12", Meetup: "from-cyan/12 to-purple/8",
};
const typeBadge: Record<EventType, string> = {
  Conference: "bg-cyan/10 text-cyan border-cyan/15", "Demo Day": "bg-purple/10 text-purple border-purple/15",
  Workshop: "bg-purple/10 text-purple border-purple/15", Summit: "bg-cyan/12 text-cyan border-cyan/20",
  Meetup: "bg-cyan/10 text-cyan border-cyan/15",
};
const roleIcon: Record<SHVRole, React.ElementType> = {
  "Investment Partner": Award, Speaker: Mic, Sponsor: Heart, Host: Sparkles,
};

const events: SHVEvent[] = [
  { title: "RAISE Summit 2025", date: "May 5–7, 2025", location: "Dubai", flag: "🇦🇪", type: "Summit", role: "Investment Partner", desc: "Flagship regional summit connecting 3,000+ founders, investors, and ecosystem builders across MENA." },
  { title: "SHV Portfolio Day", date: "April 10, 2025", location: "Cairo", flag: "🇪🇬", type: "Demo Day", role: "Host", desc: "Showcase day for Cohort 1 portfolio companies. Invite-only for investors and partners." },
  { title: "GITEX Future Stars", date: "October 14–18, 2025", location: "Dubai", flag: "🇦🇪", type: "Conference", role: "Investment Partner", desc: "The world's largest tech startup event. SHV scouts and invests from Future Stars." },
  { title: "Africa Tech Summit", date: "July 2025", location: "Nairobi", flag: "🇰🇪", type: "Summit", role: "Speaker", desc: "Pan-African tech gathering. SHV presents on cross-border venture building." },
  { title: "SHV Cohort 2 Demo Day", date: "June 28, 2025", location: "Virtual", type: "Demo Day", role: "Host", desc: "Cohort 2 companies pitch to our investor and partner network. Open registration." },
  { title: "Web Summit Riyadh", date: "September 2025", location: "Riyadh", flag: "🇸🇦", type: "Conference", role: "Sponsor", desc: "Web Summit's expansion into Saudi Arabia. SHV is a founding sponsor." },
];

const pastEvents: SHVEvent[] = [
  { title: "SHV Cohort 1 Demo Day", date: "December 15, 2024", location: "Virtual", type: "Demo Day", role: "Host", desc: "12 companies presented to 200+ investors.", past: true },
  { title: "LEAP 2025", date: "February 2025", location: "Riyadh", flag: "🇸🇦", type: "Conference", role: "Investment Partner", desc: "Saudi Arabia's flagship tech event.", past: true },
  { title: "Founders Workshop: GTM in MENA", date: "January 2025", location: "Virtual", type: "Workshop", role: "Host", desc: "Go-to-market masterclass for SHV portfolio founders.", past: true },
];

const EventCard = ({ event, index }: { event: SHVEvent; index: number }) => {
  const RoleIcon = roleIcon[event.role];
  return (
    <motion.div
      className="glass rounded-xl overflow-hidden group hover:-translate-y-1 transition-all duration-300 hover:shadow-[0_0_24px_rgba(232,146,42,0.06)]"
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}
    >
      <div className={`h-32 bg-gradient-to-br ${typeGradients[event.type]} relative flex items-end p-5`}>
        <span className={`absolute top-4 left-4 px-2.5 py-1 rounded-full text-[10px] font-mono border ${typeBadge[event.type]}`}>{event.type}</span>
        <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-[10px] font-mono bg-surface/80 text-foreground border border-cyan/10 inline-flex items-center gap-1">
          <RoleIcon size={10} /> {event.role}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display font-bold text-lg text-foreground mb-2 group-hover:text-cyan transition-colors">{event.title}</h3>
        <div className="flex flex-wrap gap-3 mb-3 font-mono text-[11px] text-text-secondary">
          <span className="flex items-center gap-1"><CalendarDays size={12} /> {event.date}</span>
          <span className="flex items-center gap-1"><MapPin size={12} /> {event.flag ? `${event.flag} ${event.location}` : event.location === "Virtual" ? "🌐 Virtual" : event.location}</span>
        </div>
        <p className="font-body text-xs text-text-secondary leading-relaxed mb-4">{event.desc}</p>
        <div className="flex items-center gap-2">
          <motion.button className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan to-purple text-cyan-foreground font-body text-xs font-medium inline-flex items-center gap-1.5" whileHover={{ boxShadow: "0 0 16px rgba(232,146,42,0.2)" }} whileTap={{ scale: 0.97 }}>
            {event.past ? "View Recap" : "Learn More"} <ExternalLink size={11} />
          </motion.button>
          {!event.past && (
            <button className="px-4 py-2 rounded-lg glass text-text-secondary font-body text-xs hover:text-foreground transition-colors inline-flex items-center gap-1.5">
              <CalendarDays size={11} /> Add to Calendar
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const InviteForm = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ eventName: "", date: "", location: "", attendance: "", invitationType: "", contact: "" });
  const update = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.eventName.trim() || !form.contact.trim()) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    toast({ title: "Invitation sent ✓", description: "We'll review and get back to you." });
    setForm({ eventName: "", date: "", location: "", attendance: "", invitationType: "", contact: "" });
  };
  const cls = "w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="font-body text-sm text-foreground block mb-1.5">Event Name <span className="text-destructive">*</span></label><input value={form.eventName} onChange={(e) => update("eventName", e.target.value)} placeholder="e.g. TechCrunch Disrupt" className={cls} /></div>
        <div><label className="font-body text-sm text-foreground block mb-1.5">Date</label><input value={form.date} onChange={(e) => update("date", e.target.value)} placeholder="e.g. June 15, 2025" className={cls} /></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="font-body text-sm text-foreground block mb-1.5">Location</label><input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="City, Country or Virtual" className={cls} /></div>
        <div><label className="font-body text-sm text-foreground block mb-1.5">Expected Attendance</label><input value={form.attendance} onChange={(e) => update("attendance", e.target.value)} placeholder="e.g. 500+" className={cls} /></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="font-body text-sm text-foreground block mb-1.5">Invitation Type</label>
          <select value={form.invitationType} onChange={(e) => update("invitationType", e.target.value)} className={`${cls} appearance-none bg-transparent`}>
            <option value="" className="bg-surface">Select...</option>
            <option value="Speaker" className="bg-surface">Speaker</option>
            <option value="Sponsor" className="bg-surface">Sponsor</option>
            <option value="Judge" className="bg-surface">Judge / Mentor</option>
            <option value="Partner" className="bg-surface">Partner</option>
          </select>
        </div>
        <div><label className="font-body text-sm text-foreground block mb-1.5">Your Contact <span className="text-destructive">*</span></label><input value={form.contact} onChange={(e) => update("contact", e.target.value)} placeholder="Email or LinkedIn" className={cls} /></div>
      </div>
      <motion.button type="submit" className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan to-purple text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2" whileHover={{ boxShadow: "0 0 20px rgba(232,146,42,0.2)" }} whileTap={{ scale: 0.97 }}>
        <Send size={14} /> Send Invitation
      </motion.button>
    </form>
  );
};

const EventsPage = () => {
  const [showPast, setShowPast] = useState(false);
  return (
    <div>
      <SEO title="Events" description="Upcoming events, summits, and demo days from Start Hub Ventures." path="/events" />
      <section className="pt-16 pb-12">
        <div className="container mx-auto px-6">
          <motion.h1 className="font-display font-extrabold text-4xl md:text-6xl text-gradient mb-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>Events & Ecosystem Gatherings</motion.h1>
          <motion.p className="font-body text-lg text-text-secondary max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>We show up where it matters — as investors, partners, and builders.</motion.p>
        </div>
      </section>
      <section className="pb-16">
        <div className="container mx-auto px-6">
          <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-cyan mb-8">Upcoming Events</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{events.map((e, i) => <EventCard key={e.title} event={e} index={i} />)}</div>
        </div>
      </section>
      <section className="pb-16">
        <div className="container mx-auto px-6">
          <button onClick={() => setShowPast(!showPast)} className="flex items-center gap-2 font-display font-semibold text-foreground mb-6 group">
            <motion.div animate={{ rotate: showPast ? 180 : 0 }} transition={{ duration: 0.2 }}><ChevronDown size={18} className="text-text-secondary group-hover:text-cyan transition-colors" /></motion.div>
            Show Past Events <span className="font-mono text-xs text-text-secondary">({pastEvents.length})</span>
          </button>
          <AnimatePresence>
            {showPast && (
              <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                {pastEvents.map((e, i) => <EventCard key={e.title} event={e} index={i} />)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      <section className="pb-24">
        <div className="container mx-auto px-6 max-w-3xl">
          <motion.div className="glass rounded-2xl p-8 md:p-10 border-glow" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-cyan/10 flex items-center justify-center"><Globe size={18} className="text-cyan" /></div>
              <h2 className="font-display font-bold text-2xl text-foreground">Invite SHV to Your Event</h2>
            </div>
            <p className="font-body text-sm text-text-secondary mb-8">Hosting an event? We'd love to participate as speakers, sponsors, or partners.</p>
            <InviteForm />
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default EventsPage;

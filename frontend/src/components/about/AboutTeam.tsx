import { motion } from "framer-motion";
import { Linkedin } from "lucide-react";

import teamData from "@/data/team.json";

interface Member {
  name: string;
  role: string;
  bio: string;
  tags: string[];
  gradient: string;
  verified?: boolean;
}

/** Only people the owner has confirmed (verified: true in team.json). */
const team = (teamData.team as Member[]).filter((m) => m.verified === true);

const TeamCard = ({ member, index }: { member: Member; index: number }) => (
  <motion.div
    className="group [perspective:1000px]"
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1, duration: 0.5 }}
  >
    <div className="relative w-full h-[340px] [transform-style:preserve-3d] transition-transform duration-700 group-hover:[transform:rotateY(180deg)]">
      {/* Front */}
      <div className="absolute inset-0 glass rounded-xl p-6 flex flex-col items-center justify-center [backface-visibility:hidden]">
        <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center mb-4`}>
          <span className="font-display font-bold text-2xl text-foreground">
            {member.name.split(" ").map(n => n[0]).join("")}
          </span>
        </div>
        <h3 className="font-display font-bold text-lg text-foreground">{member.name}</h3>
        <p className="font-body text-sm text-text-secondary mt-1">{member.role}</p>
        <a href="#" className="mt-4 text-text-secondary hover:text-cyan transition-colors">
          <Linkedin size={18} />
        </a>
      </div>

      {/* Back */}
      <div className="absolute inset-0 glass rounded-xl p-6 flex flex-col justify-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
        <h3 className="font-display font-bold text-lg text-foreground mb-2">{member.name}</h3>
        <p className="font-body text-sm text-text-secondary leading-relaxed mb-4">{member.bio}</p>
        <div className="flex flex-wrap gap-2">
          {member.tags.map(tag => (
            <span key={tag} className="px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wide text-cyan border border-cyan/15 bg-cyan/5">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

const AboutTeam = () =>
  team.length === 0 ? null : (
  <section className="relative z-10 py-24">
    <div className="container mx-auto px-6">
      <div className="text-center mb-16">
        <motion.span className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          The Team
        </motion.span>
        <motion.h2 className="font-display font-bold text-3xl md:text-5xl text-gradient"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          Our Leadership
        </motion.h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {team.map((m, i) => (
          <TeamCard key={i} member={m} index={i} />
        ))}
      </div>
    </div>
  </section>
  );

export default AboutTeam;

import { Link } from "react-router-dom";
import { Linkedin, Twitter, Instagram, Send } from "lucide-react";
import { useState } from "react";

const footerLinks = {
  company: [
    { label: "About Us", path: "/about" },
    { label: "Portfolio", path: "/portfolio" },
    { label: "Ecosystem", path: "/ecosystem" },
    { label: "Programs", path: "/programs" },
    { label: "Invest", path: "/invest" },
  ],
  resources: [
    { label: "Insights", path: "/insights" },
    { label: "Events", path: "/events" },
    { label: "Apply", path: "/apply" },
    { label: "Dashboard", path: "/dashboard" },
  ],
};

const socialLinks = [
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Twitter, href: "#", label: "X / Twitter" },
  { icon: Instagram, href: "#", label: "Instagram" },
];

const Footer = () => {
  const [email, setEmail] = useState("");

  return (
    <footer className="relative z-10 mt-20">
      <div
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, #E8922A, #D9512B, #E8922A, transparent)",
        }}
      />

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 1L19 10L10 19L1 10L10 1Z" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-cyan" />
                <path d="M10 5L15 10L10 15L5 10L10 5Z" fill="currentColor" className="text-cyan" opacity="0.4" />
              </svg>
              <span className="font-display font-bold text-lg text-foreground">
                Start Hub Ventures
              </span>
            </div>
            <p className="font-body text-sm text-text-secondary leading-relaxed">
              Building and investing in the ventures shaping tomorrow's world.
              A global Venture Studio & Venture Lab.
            </p>
            <div className="flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center text-text-secondary hover:text-cyan hover:shadow-[0_0_16px_rgba(232,146,42,0.12)] transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              Company
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-body text-sm text-text-secondary hover:text-cyan transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              Resources
            </h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-body text-sm text-text-secondary hover:text-cyan transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              Newsletter
            </h4>
            <p className="font-body text-sm text-text-secondary mb-4">
              Stay ahead with venture insights and ecosystem updates.
            </p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setEmail("");
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 px-4 py-2 rounded-lg bg-surface border border-cyan/10 text-foreground font-body text-sm placeholder:text-text-secondary focus:outline-none focus:border-cyan/40 transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium hover:shadow-[0_0_16px_rgba(232,146,42,0.14)] transition-all duration-300 flex items-center gap-1"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-cyan/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-body text-text-secondary">
            <span>© {new Date().getFullYear()} Start Hub Ventures. All rights reserved.</span>
            <span className="font-mono text-cyan/40 uppercase tracking-widest text-[10px]">
              Built for Global Ecosystems
            </span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-cyan transition-colors">Privacy</a>
              <a href="#" className="hover:text-cyan transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

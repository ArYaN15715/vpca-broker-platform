import { Logo } from "@/components/shared/Logo";
import { Link } from "@tanstack/react-router";
import { CheckCircle, Mail, MapPin, Phone, Send } from "lucide-react";
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Members", to: "/members" },
  { label: "Events", to: "/events" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

const RESOURCES = [
  { label: "Broker Tools", href: "#" },
  { label: "Market Reports", href: "#" },
  { label: "Property Valuation", href: "#" },
  { label: "FAQ", href: "#" },
  { label: "Membership Benefits", href: "#" },
];

export function PublicFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubscribed(true);
    setLoading(false);
  };

  return (
    <footer
      className="relative overflow-hidden"
      style={{ backgroundColor: "#0A1F44" }}
      data-ocid="public.footer"
    >
      {/* Subtle animated gradient mesh background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% 40%, rgba(201,169,97,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 80%, rgba(0,135,90,0.1) 0%, transparent 50%)",
        }}
      />

      {/* Main Grid */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Col 1: About */}
          <div className="space-y-5">
            <Logo variant="light" />
            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Vadodara Property Brokers Association — unifying 500+ verified
              brokers to elevate real estate standards across Vadodara since
              2009.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4
              className="text-xs font-bold tracking-[0.2em] uppercase mb-5"
              style={{ color: "#C9A961" }}
            >
              Quick Links
            </h4>
            <ul className="space-y-3">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm font-medium transition-colors hover:text-white duration-200"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Resources */}
          <div>
            <h4
              className="text-xs font-bold tracking-[0.2em] uppercase mb-5"
              style={{ color: "#C9A961" }}
            >
              Resources
            </h4>
            <ul className="space-y-3">
              {RESOURCES.map((r) => (
                <li key={r.label}>
                  <a
                    href={r.href}
                    className="text-sm font-medium transition-colors hover:text-white duration-200"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact + Social */}
          <div className="space-y-5">
            <h4
              className="text-xs font-bold tracking-[0.2em] uppercase mb-5"
              style={{ color: "#C9A961" }}
            >
              Get in Touch
            </h4>
            <div className="space-y-3">
              <a
                href="https://maps.google.com"
                className="flex items-start gap-3 text-sm hover:text-white transition-colors duration-200 group"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors"
                  style={{ background: "rgba(201,169,97,0.15)" }}
                >
                  <MapPin size={14} style={{ color: "#C9A961" }} />
                </div>
                <span>VPCA Office, Alkapuri, Vadodara — 390007</span>
              </a>
              <a
                href="tel:+912652234567"
                className="flex items-center gap-3 text-sm hover:text-white transition-colors duration-200"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(201,169,97,0.15)" }}
                >
                  <Phone size={14} style={{ color: "#C9A961" }} />
                </div>
                +91 265 223 4567
              </a>
              <a
                href="mailto:info@vpcabrokers.in"
                className="flex items-center gap-3 text-sm hover:text-white transition-colors duration-200"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(201,169,97,0.15)" }}
                >
                  <Mail size={14} style={{ color: "#C9A961" }} />
                </div>
                info@vpcabrokers.in
              </a>
            </div>
            {/* Social Icons */}
            <div className="flex gap-2.5 pt-2">
              {[
                {
                  icon: Instagram,
                  href: "https://instagram.com",
                  label: "Instagram",
                },
                {
                  icon: Linkedin,
                  href: "https://linkedin.com",
                  label: "LinkedIn",
                },
                {
                  icon: Facebook,
                  href: "https://facebook.com",
                  label: "Facebook",
                },
                {
                  icon: Youtube,
                  href: "https://youtube.com",
                  label: "YouTube",
                },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon size={16} style={{ color: "rgba(255,255,255,0.6)" }} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div
          className="mt-14 pt-10 border-t"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h4 className="text-lg font-display font-bold text-white mb-1">
                Stay Updated
              </h4>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                Get market updates, events, and member news in your inbox.
              </p>
            </div>
            <div className="max-w-md w-full lg:w-auto">
              {subscribed ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2"
                  style={{ color: "#00875A" }}
                >
                  <CheckCircle size={18} />
                  <span className="text-sm font-medium text-white">
                    You're subscribed! Thank you.
                  </span>
                </motion.div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full h-11 pl-4 pr-4 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        color: "white",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                      data-ocid="footer.newsletter_input"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 h-11 rounded-xl text-sm font-semibold flex items-center gap-2 flex-shrink-0 disabled:opacity-60 transition-all duration-200 hover:shadow-lg"
                    style={{
                      background:
                        "linear-gradient(135deg, #C9A961, #D4B896, #C9A961)",
                      color: "#0A1F44",
                    }}
                    data-ocid="footer.newsletter_submit"
                  >
                    {loading ? (
                      "..."
                    ) : (
                      <>
                        Subscribe
                        <Send size={14} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Strip */}
      <div
        className="relative border-t"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p
            className="text-xs font-medium"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            © {new Date().getFullYear()} VPCA — Vadodara Property Brokers
            Association. All rights reserved.
          </p>
          <p
            className="text-xs font-medium"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Designed for Vadodara's Real Estate Future
          </p>
        </div>
      </div>
    </footer>
  );
}

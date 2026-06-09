import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Members", to: "/members" },
  { label: "Events", to: "/events" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export function PublicHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <motion.header
        data-ocid="public.header"
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b"
        style={{
          backgroundColor: scrolled
            ? "rgba(255,255,255,0.92)"
            : "rgba(255,255,255,0.75)",
          borderColor: "rgba(10,31,68,0.08)",
          boxShadow: scrolled ? "0 4px 20px rgba(10,31,68,0.06)" : "none",
        }}
        animate={{ height: scrolled ? 64 : 80 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0" data-ocid="public.logo_link">
            <Logo size={scrolled ? "sm" : "md"} />
          </Link>

          {/* Desktop Nav */}
          <nav
            className="hidden md:flex items-center gap-8"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm font-semibold text-[#0F172A]/70 hover:text-[#0A1F44] relative group transition-colors duration-200"
                data-ocid={`public.nav.${link.label.toLowerCase()}`}
              >
                {link.label}
                <span
                  className="absolute -bottom-1 left-0 right-0 h-0.5 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 rounded-full"
                  style={{ background: "#C9A961" }}
                />
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full font-semibold text-sm px-5 border-[#0A1F44]/30 hover:border-[#0A1F44]/60 hover:bg-[#0A1F44]/5 text-[#0A1F44] transition-all duration-200"
                data-ocid="public.login_button"
              >
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button
                type="button"
                size="sm"
                className="rounded-full font-semibold text-sm px-5 text-[#0A1F44] group transition-all duration-200 hover:shadow-lg"
                style={{
                  background:
                    "linear-gradient(135deg, #C9A961 0%, #D4B896 50%, #C9A961 100%)",
                }}
                data-ocid="public.join_button"
              >
                Join VPCA
                <ArrowRight
                  size={14}
                  className="ml-1.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Button>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            className="md:hidden p-2 rounded-xl hover:bg-[#0A1F44]/5 transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            data-ocid="public.mobile_menu_toggle"
          >
            {menuOpen ? (
              <X size={22} style={{ color: "#0A1F44" }} />
            ) : (
              <Menu size={22} style={{ color: "#0A1F44" }} />
            )}
          </button>
        </div>
      </motion.header>

      {/* Mobile Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col pt-24 px-8"
            style={{ backgroundColor: "rgba(10,31,68,0.97)" }}
            data-ocid="public.mobile_menu"
          >
            <motion.nav
              className="flex flex-col gap-2 mt-4"
              initial="initial"
              animate="animate"
              variants={{
                animate: {
                  transition: { staggerChildren: 0.07, delayChildren: 0.15 },
                },
                initial: {},
              }}
            >
              {NAV_LINKS.map((link) => (
                <motion.div
                  key={link.to}
                  variants={{
                    initial: { opacity: 0, y: 20 },
                    animate: {
                      opacity: 1,
                      y: 0,
                      transition: { ease: [0.16, 1, 0.3, 1], duration: 0.5 },
                    },
                  }}
                >
                  <Link
                    to={link.to}
                    className="block py-3 text-2xl font-display font-bold text-white/90 hover:text-[#C9A961] transition-colors"
                    onClick={() => setMenuOpen(false)}
                    data-ocid={`public.mobile_nav.${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
            <motion.div
              className="mt-10 flex flex-col gap-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-full font-semibold border-white/30 text-white hover:bg-white/10 hover:text-white"
                  data-ocid="public.mobile_login"
                >
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>
                <Button
                  type="button"
                  className="w-full rounded-full font-semibold text-[#0A1F44]"
                  style={{
                    background:
                      "linear-gradient(135deg, #C9A961 0%, #D4B896 50%, #C9A961 100%)",
                  }}
                  data-ocid="public.mobile_join"
                >
                  Join VPCA
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

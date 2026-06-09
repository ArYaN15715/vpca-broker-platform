import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useInView, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Lightbox from "yet-another-react-lightbox";
import { z } from "zod";
import "yet-another-react-lightbox/styles.css";
import { PublicLayout } from "@/components/public/PublicLayout";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { getEvents, submitInquiry } from "@/services/api";
import type { Event } from "@/types";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Handshake,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Phone,
  TrendingUp,
  ZoomIn,
} from "lucide-react";

// ─── Zod Schema ───────────────────────────────────────────────────────────────

const inquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});
type InquiryForm = z.infer<typeof inquirySchema>;

// ─── Count Up Hook ────────────────────────────────────────────────────────────

function useCountUp(target: number, triggered: boolean) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 80, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (triggered) motionVal.set(target);
  }, [triggered, target, motionVal]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (v) =>
      setDisplay(Math.round(v)),
    );
    return unsubscribe;
  }, [springVal]);

  return display;
}

// ─── Stat Chip (navy badge style) ─────────────────────────────────────────────

function StatChip({
  target,
  suffix,
  label,
  triggered,
}: {
  target: number;
  suffix: string;
  label: string;
  triggered: boolean;
}) {
  const value = useCountUp(target, triggered);
  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full"
      style={{ background: "rgba(10,31,68,0.7)" }}
    >
      <span
        className="font-display text-sm font-bold"
        style={{ color: "#C9A961" }}
      >
        {value.toLocaleString("en-IN")}
        {suffix}
      </span>
      <span className="text-white/70 text-xs">{label}</span>
    </div>
  );
}

// ─── Mission Card ─────────────────────────────────────────────────────────────

interface MissionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
}

function MissionCard({ icon, title, description, delay }: MissionCardProps) {
  return (
    <motion.div
      variants={fadeUp}
      transition={{ delay }}
      className="group bg-card rounded-2xl p-6 border border-[#E2E8F0] hover:border-[#C9A961] transition-all duration-300 hover:-translate-y-2"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      whileHover={{
        boxShadow: "0 20px 60px -15px rgba(201,169,97,0.25)",
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
        style={{ background: "#0A1F44" }}
      >
        <div style={{ color: "#C9A961" }}>{icon}</div>
      </div>
      <h3 className="font-display text-base font-bold text-[#0F172A] mb-2">
        {title}
      </h3>
      <p className="text-[#64748B] text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

// ─── Event Card (grid style) ──────────────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  Meeting: "NETWORKING",
  Training: "EDUCATION",
  Celebration: "SOCIAL WORK",
  "Business Event": "BUSINESS",
  "Social Work": "SOCIAL WORK",
};

function EventGridCard({ event, index = 0 }: { event: Event; index?: number }) {
  const dateObj = new Date(event.date);
  const day = dateObj.getDate();
  const month = dateObj.toLocaleString("default", { month: "short" });
  const year = dateObj.getFullYear();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -4 }}
      className="group bg-card rounded-2xl border border-[#E2E8F0] overflow-hidden cursor-pointer"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      data-ocid={`home.event_card.${index + 1}`}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.image || "/assets/images/placeholder.svg"}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Category pill overlay */}
        <div className="absolute top-3 left-3">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white text-[#0A1F44] shadow-sm">
            {categoryLabels[event.category] || event.category.toUpperCase()}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-[#94A3B8] text-sm mb-2">
          <Calendar className="w-4 h-4" />
          <span>
            {day} {month} {year}
          </span>
        </div>
        <h3 className="font-display font-semibold text-[#0A1F44] text-base leading-snug line-clamp-2 mb-2 group-hover:text-[#C9A961] transition-colors">
          {event.title}
        </h3>
        <p className="text-[#64748B] text-sm line-clamp-2 mb-4">
          {event.description}
        </p>
        <button
          type="button"
          className="w-full text-sm font-semibold py-2.5 rounded-xl text-white transition-all duration-200 hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
          }}
          data-ocid={`home.event_register_button.${index + 1}`}
        >
          Register
        </button>
      </div>
    </motion.div>
  );
}

// ─── Gallery Data ───────────────────────────────────────────────────────────────

const galleryImages = [
  { src: "/assets/vadodara-skyline.jpg", alt: "Vadodara Skyline" },
  { src: "/assets/event-1.jpg", alt: "VPCA Annual Meeting" },
  { src: "/assets/event-2.jpg", alt: "Real Estate Workshop" },
  { src: "/assets/founder.jpg", alt: "VPCA Leadership" },
  { src: "/assets/event-3.jpg", alt: "Networking Event" },
];

// ─── Brokerage Names ──────────────────────────────────────────────────────────

const brokerageRow1 = [
  "VIVAAN REALTY",
  "PATEL ESTATES",
  "ROYAL PROPERTIES",
  "AKSH GROUP",
  "MAHARAJA HOMES",
];
const brokerageRow2 = [
  "TRIDENT REALTY",
  "HERITAGE ESTATES",
  "SURYA REALTORS",
  "GREENFIELD BROKERS",
  "SKYLINE VENTURES",
];

// ─── HomePage ─────────────────────────────────────────────────────────────────

export function HomePage() {
  // Hero state
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(heroRef, { once: true });

  // Stats section ref
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true });

  // About section
  const aboutRef = useRef<HTMLDivElement>(null);
  const aboutInView = useInView(aboutRef, { once: true, margin: "-100px" });

  // Mission section
  const missionRef = useRef<HTMLDivElement>(null);
  const missionInView = useInView(missionRef, { once: true, margin: "-80px" });

  // Events section
  const eventsRef = useRef<HTMLDivElement>(null);
  const eventsInView = useInView(eventsRef, { once: true, margin: "-80px" });

  // Members section
  const membersRef = useRef<HTMLDivElement>(null);
  const membersInView = useInView(membersRef, { once: true, margin: "-80px" });

  // Gallery section
  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryInView = useInView(galleryRef, { once: true, margin: "-80px" });

  // Inquiry section
  const inquiryRef = useRef<HTMLDivElement>(null);
  const inquiryInView = useInView(inquiryRef, { once: true, margin: "-80px" });

  // Scroll indicator
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Events query
  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: () => getEvents(),
  });

  // Event carousel pagination
  const [eventPage, setEventPage] = useState(0);
  const eventsPerPage = 3;
  const totalEventPages = events ? Math.ceil(events.length / eventsPerPage) : 1;
  const visibleEvents = events?.slice(
    eventPage * eventsPerPage,
    eventPage * eventsPerPage + eventsPerPage,
  );

  // Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Inquiry form
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InquiryForm>({
    resolver: zodResolver(inquirySchema),
  });

  const _watchedFields = watch(["name", "phone", "email", "message"]);

  const onSubmitInquiry = async (data: InquiryForm) => {
    // 🔌 BACKEND HOOK: submitInquiry
    setFormSubmitting(true);
    try {
      await submitInquiry(data);
      setFormSubmitted(true);
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      {/* ── SECTION 1: HERO ─────────────────────────────────────────────── */}
      <section
        className="relative w-full h-screen min-h-[700px] flex items-center overflow-hidden -mt-20"
        ref={heroRef}
        data-ocid="home.hero_section"
      >
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/assets/vadodara-skyline.jpg')`,
          }}
        />
        {/* Dark gradient overlay — heavier at bottom */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,31,68,0.85) 0%, rgba(10,31,68,0.5) 40%, rgba(10,31,68,0.2) 100%)",
          }}
        />
        {/* Left-side vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(10,31,68,0.6) 0%, transparent 50%)",
          }}
        />

        {/* Active Now pill — top right */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="absolute top-24 right-6 md:right-10 flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-white text-sm"
          data-ocid="home.active_now_pill"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          27 brokers online now
        </motion.div>

        {/* Content — center-left */}
        <div className="relative z-10 container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            {/* Eyebrow */}
            <p
              className="text-xs font-bold tracking-[0.2em] uppercase mb-5"
              style={{ color: "#C9A961" }}
            >
              VADODARA PROPERTY BROKERS ASSOCIATION
            </p>

            {/* H1 */}
            <h1 className="font-display text-4xl sm:text-5xl md:text-[56px] font-extrabold text-white leading-[1.1] mb-6">
              Building Vadodara&apos;s{" "}
              <span style={{ color: "#C9A961" }}>Real Estate Future</span>,
              Together.
            </h1>

            {/* Subtitle */}
            <p className="text-white/80 text-base md:text-lg mb-8 leading-relaxed max-w-md">
              A trusted network of 500+ verified brokers driving unity, growth
              and excellence in Vadodara&apos;s property market.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3 mb-8">
              <motion.a
                href="/register"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-[#0A1F44] shadow-lg transition-all duration-200"
                style={{
                  background:
                    "linear-gradient(135deg, #C9A961 0%, #e8c462 100%)",
                }}
                data-ocid="home.join_vpca_button"
              >
                Join VPCA
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </motion.a>
              <motion.a
                href="/members"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white border border-white/40 bg-transparent backdrop-blur-sm transition-all duration-200 hover:bg-white/10"
                data-ocid="home.explore_members_button"
              >
                Explore Members
              </motion.a>
            </div>

            {/* Counter pills row */}
            <div ref={statsRef} className="flex flex-wrap gap-3">
              <StatChip
                target={500}
                suffix="+"
                label="Brokers"
                triggered={statsInView}
              />
              <StatChip
                target={12000}
                suffix="+"
                label="Properties"
                triggered={statsInView}
              />
              <StatChip
                target={15}
                suffix=" yrs"
                label="Strong"
                triggered={statsInView}
              />
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: scrolled ? 0 : 1 }}
          transition={{ duration: 0.4 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          data-ocid="home.scroll_indicator"
        >
          <div className="w-6 h-9 rounded-full border-2 border-white/40 flex justify-center pt-1.5">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="w-1.5 h-1.5 rounded-full bg-white/70"
            />
          </div>
          <ChevronDown className="w-4 h-4 text-white/40" />
        </motion.div>
      </section>

      {/* ── SECTION 2: ABOUT OVERVIEW ───────────────────────────────────── */}
      <section
        className="py-24 bg-background"
        ref={aboutRef}
        data-ocid="home.about_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center">
            {/* Left: Photo collage (~45%) */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={aboutInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-5 relative h-[420px] md:h-[500px]"
            >
              {/* Image 1 — top left, rotated -2deg */}
              <div
                className="absolute top-0 left-0 w-52 md:w-60 h-40 md:h-48 rounded-2xl overflow-hidden shadow-xl border-4 border-white"
                style={{ transform: "rotate(-2deg)", zIndex: 3 }}
              >
                <img
                  src="/assets/event-1.jpg"
                  alt="VPCA Members"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Image 2 — top right, rotated 2deg */}
              <div
                className="absolute top-6 right-0 w-48 md:w-56 h-36 md:h-44 rounded-2xl overflow-hidden shadow-xl border-4 border-white"
                style={{ transform: "rotate(2deg)", zIndex: 2 }}
              >
                <img
                  src="/assets/event-2.jpg"
                  alt="VPCA Event"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Image 3 — bottom center, rotated 0deg */}
              <div
                className="absolute bottom-4 left-8 w-56 md:w-64 h-44 md:h-52 rounded-2xl overflow-hidden shadow-xl border-4 border-white"
                style={{ transform: "rotate(0deg)", zIndex: 1 }}
              >
                <img
                  src="/assets/founder.jpg"
                  alt="VPCA Founder"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            {/* Right: Text content (~55%) */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={aboutInView ? { opacity: 1, x: 0 } : {}}
              transition={{
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.15,
              }}
              className="md:col-span-7"
            >
              <p
                className="text-xs font-bold tracking-[0.2em] uppercase mb-3"
                style={{ color: "#00875A" }}
              >
                ABOUT VPCA
              </p>
              <h2 className="font-display text-3xl md:text-[42px] font-bold text-[#0A1F44] mb-6 leading-tight">
                More than an association.{" "}
                <span style={{ color: "#00875A" }}>A movement.</span>
              </h2>
              <div className="space-y-4 text-[#64748B] leading-relaxed">
                <p>
                  Founded in 2009, the Vadodara Property Brokers Association has
                  been the backbone of Vadodara&apos;s real estate ecosystem. We
                  unite brokers, developers, and buyers under a common vision of
                  transparent, ethical, and growth-oriented property
                  transactions.
                </p>
                <p>
                  From championing broker rights at regulatory bodies to
                  organising industry-first training programs, VPCA has
                  consistently raised the bar for professionalism in
                  Gujarat&apos;s property market.
                </p>
                <p>
                  Our members span every corner of Vadodara — from Alkapuri to
                  Gotri, from Karelibaug to Waghodia Road — ensuring that no
                  property seeker goes unmatched.
                </p>
              </div>
              <a
                href="/about"
                className="group inline-flex items-center gap-2 font-semibold text-[#0A1F44] relative mt-6"
                data-ocid="home.read_story_link"
              >
                Read Our Story
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                <span
                  className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-300"
                  style={{ background: "#C9A961" }}
                />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: MISSION CARDS ─────────────────────────────────────── */}
      <section
        className="py-24"
        style={{
          background: "linear-gradient(180deg, #F8FAFC 0%, #F0FDF4 100%)",
        }}
        ref={missionRef}
        data-ocid="home.mission_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={missionInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <p
              className="text-xs font-bold tracking-[0.2em] uppercase mb-3"
              style={{ color: "#C9A961" }}
            >
              OUR MISSION
            </p>
            <h2 className="font-display text-3xl md:text-[40px] font-bold text-[#0A1F44] mb-3">
              What Drives Us
            </h2>
            <p className="text-[#64748B] max-w-lg mx-auto">
              Four pillars that anchor every decision we make as an association.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate={missionInView ? "animate" : "initial"}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <MissionCard
              icon={<Handshake className="w-6 h-6" />}
              title="Unity"
              description="Bringing Vadodara's brokers together to form a powerful, supportive network that benefits all members."
              delay={0}
            />
            <MissionCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Progress"
              description="Driving professional growth through training, certifications, and access to the latest market intelligence."
              delay={0.08}
            />
            <MissionCard
              icon={<Heart className="w-6 h-6" />}
              title="Social Work"
              description="Giving back to Vadodara through community initiatives, affordable housing drives, and charitable programs."
              delay={0.16}
            />
            <MissionCard
              icon={<Building2 className="w-6 h-6" />}
              title="Business Growth"
              description="Creating opportunities for brokers to expand their businesses through referrals, co-brokerage, and joint ventures."
              delay={0.24}
            />
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 4: NEWS & EVENTS GRID ─────────────────────────────────── */}
      <section
        className="py-24 bg-background"
        ref={eventsRef}
        data-ocid="home.events_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          {/* Header row */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <p
                className="text-xs font-bold tracking-[0.2em] uppercase mb-2"
                style={{ color: "#C9A961" }}
              >
                LATEST FROM VPCA
              </p>
              <h2 className="font-display text-3xl md:text-[40px] font-bold text-[#0A1F44]">
                News &amp; Events
              </h2>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEventPage((p) => Math.max(0, p - 1))}
                disabled={eventPage === 0}
                className="w-10 h-10 rounded-full border border-[#E2E8F0] flex items-center justify-center hover:border-[#C9A961] hover:bg-[#C9A961]/10 transition-all disabled:opacity-40"
                data-ocid="home.events_prev"
                aria-label="Previous events"
              >
                <ChevronLeft className="w-4 h-4 text-[#0A1F44]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setEventPage((p) => Math.min(totalEventPages - 1, p + 1))
                }
                disabled={eventPage >= totalEventPages - 1}
                className="w-10 h-10 rounded-full border border-[#E2E8F0] flex items-center justify-center hover:border-[#C9A961] hover:bg-[#C9A961]/10 transition-all disabled:opacity-40"
                data-ocid="home.events_next"
                aria-label="Next events"
              >
                <ChevronRight className="w-4 h-4 text-[#0A1F44]" />
              </button>
              <a
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1F44] hover:text-[#C9A961] transition-colors ml-2"
                data-ocid="home.view_all_events_link"
              >
                View All <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Events Grid */}
          {eventsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={`skeleton-${i}`}
                  className="h-80 rounded-2xl bg-muted animate-pulse"
                />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={eventsInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {visibleEvents?.map((event, i) => (
                <EventGridCard key={event.id} event={event} index={i} />
              ))}
            </motion.div>
          )}

          {/* Dot indicators */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {Array.from({ length: totalEventPages }).map((_, i) => (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: dot indicators are stable by page count
                key={`event-dot-${i}`}
                type="button"
                onClick={() => setEventPage(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === eventPage
                    ? "bg-[#0A1F44] w-6"
                    : "bg-[#E2E8F0] hover:bg-[#C9A961]"
                }`}
                data-ocid={`home.events_dot.${i + 1}`}
                aria-label={`Go to event page ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: MEMBERS / BROKERAGES ──────────────────────────────── */}
      <section
        className="py-20"
        style={{ background: "#F8FAFC" }}
        ref={membersRef}
        data-ocid="home.members_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={membersInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <p
              className="text-xs font-bold tracking-[0.2em] uppercase mb-3"
              style={{ color: "#C9A961" }}
            >
              OUR COMMUNITY
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#0A1F44]">
              Trusted by Vadodara&apos;s Leading Brokerages
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={membersInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            {/* Row 1 */}
            <div className="flex flex-wrap justify-center gap-3">
              {brokerageRow1.map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#E2E8F0] shadow-sm hover:border-[#C9A961] hover:shadow-md transition-all duration-300"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: "#0A1F44" }}
                  >
                    <Building2 className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
                    {name}
                  </span>
                </div>
              ))}
            </div>
            {/* Row 2 */}
            <div className="flex flex-wrap justify-center gap-3">
              {brokerageRow2.map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#E2E8F0] shadow-sm hover:border-[#C9A961] hover:shadow-md transition-all duration-300"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: "#0A1F44" }}
                  >
                    <Building2 className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 6: GALLERY PREVIEW (Bento Grid) ───────────────────────── */}
      <section
        className="py-24 bg-background"
        ref={galleryRef}
        data-ocid="home.gallery_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={galleryInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <p
                className="text-xs font-bold tracking-[0.2em] uppercase mb-2"
                style={{ color: "#C9A961" }}
              >
                MOMENTS
              </p>
              <h2 className="font-display text-3xl md:text-[40px] font-bold text-[#0A1F44]">
                Captured at VPCA
              </h2>
            </div>
            <a
              href="/gallery"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1F44] hover:text-[#C9A961] transition-colors"
              data-ocid="home.view_full_gallery_link"
            >
              View Full Gallery <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Bento Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={galleryInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-3 gap-4"
          >
            {/* Large image — left, spans 2 rows */}
            <button
              type="button"
              className="group relative overflow-hidden rounded-2xl cursor-pointer col-span-1 row-span-2 md:col-span-1 md:row-span-2"
              style={{ minHeight: "320px" }}
              onClick={() => {
                setLightboxIndex(0);
                setLightboxOpen(true);
              }}
              data-ocid="home.gallery_item.1"
            >
              <img
                src={galleryImages[0].src}
                alt={galleryImages[0].alt}
                className="w-full h-full object-cover absolute inset-0 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </button>

            {/* Top right medium */}
            <button
              type="button"
              className="group relative overflow-hidden rounded-2xl cursor-pointer"
              style={{ aspectRatio: "16/10" }}
              onClick={() => {
                setLightboxIndex(1);
                setLightboxOpen(true);
              }}
              data-ocid="home.gallery_item.2"
            >
              <img
                src={galleryImages[1].src}
                alt={galleryImages[1].alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </button>

            {/* Top right medium 2 */}
            <button
              type="button"
              className="group relative overflow-hidden rounded-2xl cursor-pointer"
              style={{ aspectRatio: "16/10" }}
              onClick={() => {
                setLightboxIndex(2);
                setLightboxOpen(true);
              }}
              data-ocid="home.gallery_item.3"
            >
              <img
                src={galleryImages[2].src}
                alt={galleryImages[2].alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </button>

            {/* Bottom right medium */}
            <button
              type="button"
              className="group relative overflow-hidden rounded-2xl cursor-pointer"
              style={{ aspectRatio: "16/10" }}
              onClick={() => {
                setLightboxIndex(3);
                setLightboxOpen(true);
              }}
              data-ocid="home.gallery_item.4"
            >
              <img
                src={galleryImages[3].src}
                alt={galleryImages[3].alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </button>

            {/* Bottom right medium 2 */}
            <button
              type="button"
              className="group relative overflow-hidden rounded-2xl cursor-pointer"
              style={{ aspectRatio: "16/10" }}
              onClick={() => {
                setLightboxIndex(4);
                setLightboxOpen(true);
              }}
              data-ocid="home.gallery_item.5"
            >
              <img
                src={galleryImages[4].src}
                alt={galleryImages[4].alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </button>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={galleryImages}
      />

      {/* ── SECTION 7: INQUIRY FORM ──────────────────────────────────────── */}
      <section
        className="py-24"
        style={{ background: "#F8FAFC" }}
        ref={inquiryRef}
        data-ocid="home.inquiry_section"
      >
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            {/* Left */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={inquiryInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <p
                className="text-xs font-bold tracking-[0.2em] uppercase mb-3"
                style={{ color: "#00875A" }}
              >
                GET IN TOUCH
              </p>
              <h2 className="font-display text-3xl md:text-[42px] font-bold text-[#0A1F44] mb-6 leading-tight">
                Have a question?{" "}
                <span style={{ color: "#C9A961" }}>We&apos;re listening.</span>
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-[#E2E8F0]">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
                    }}
                  >
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Address</p>
                    <p className="font-semibold text-[#0F172A] text-sm">
                      VPCA House, Alkapuri, Vadodara, Gujarat 390007
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-[#E2E8F0]">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, #00875A 0%, #00a86b 100%)",
                    }}
                  >
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Phone</p>
                    <a
                      href="tel:+912652345678"
                      className="font-semibold text-[#0F172A] text-sm hover:text-[#00875A] transition-colors"
                    >
                      +91 265 234 5678
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-[#E2E8F0]">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, #C9A961 0%, #e8c462 100%)",
                    }}
                  >
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Email</p>
                    <a
                      href="mailto:info@vpcabrokers.in"
                      className="font-semibold text-[#0F172A] text-sm hover:text-[#C9A961] transition-colors"
                    >
                      info@vpcabrokers.in
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right: Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={inquiryInView ? { opacity: 1, x: 0 } : {}}
              transition={{
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.1,
              }}
            >
              <div
                className="bg-card border border-[#E2E8F0] rounded-2xl p-8"
                style={{
                  boxShadow:
                    "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
                }}
              >
                {formSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-10 text-center"
                    data-ocid="home.inquiry_success_state"
                  >
                    <CheckCircle2
                      className="w-16 h-16 mb-4"
                      style={{ color: "#00875A" }}
                    />
                    <h3 className="font-display text-xl font-bold text-[#0A1F44] mb-2">
                      Message Sent!
                    </h3>
                    <p className="text-[#64748B]">
                      Thank you for reaching out. Our team will contact you
                      within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form
                    onSubmit={handleSubmit(onSubmitInquiry)}
                    className="space-y-5"
                    data-ocid="home.inquiry_form"
                  >
                    {/* Name */}
                    <div className="relative">
                      <input
                        {...register("name")}
                        id="inq-name"
                        placeholder=" "
                        className="peer w-full px-4 pt-5 pb-2 rounded-xl border border-[#E2E8F0] bg-background text-[#0F172A] text-sm outline-none focus:border-[#0A1F44] transition-colors"
                        data-ocid="home.inquiry_name_input"
                      />
                      <label
                        htmlFor="inq-name"
                        className="absolute left-4 top-3.5 text-[#64748B] text-sm pointer-events-none transition-all duration-200 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-[#0A1F44] peer-not-placeholder-shown:top-1.5 peer-not-placeholder-shown:text-xs"
                      >
                        Full Name
                      </label>
                      {errors.name && (
                        <p
                          className="text-xs text-red-500 mt-1"
                          data-ocid="home.inquiry_name_error"
                        >
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="relative">
                      <input
                        {...register("phone")}
                        id="inq-phone"
                        placeholder=" "
                        className="peer w-full px-4 pt-5 pb-2 rounded-xl border border-[#E2E8F0] bg-background text-[#0F172A] text-sm outline-none focus:border-[#0A1F44] transition-colors"
                        data-ocid="home.inquiry_phone_input"
                      />
                      <label
                        htmlFor="inq-phone"
                        className="absolute left-4 top-3.5 text-[#64748B] text-sm pointer-events-none transition-all duration-200 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-[#0A1F44] peer-not-placeholder-shown:top-1.5 peer-not-placeholder-shown:text-xs"
                      >
                        Phone Number
                      </label>
                      {errors.phone && (
                        <p
                          className="text-xs text-red-500 mt-1"
                          data-ocid="home.inquiry_phone_error"
                        >
                          {errors.phone.message}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="relative">
                      <input
                        {...register("email")}
                        id="inq-email"
                        placeholder=" "
                        className="peer w-full px-4 pt-5 pb-2 rounded-xl border border-[#E2E8F0] bg-background text-[#0F172A] text-sm outline-none focus:border-[#0A1F44] transition-colors"
                        data-ocid="home.inquiry_email_input"
                      />
                      <label
                        htmlFor="inq-email"
                        className="absolute left-4 top-3.5 text-[#64748B] text-sm pointer-events-none transition-all duration-200 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-[#0A1F44] peer-not-placeholder-shown:top-1.5 peer-not-placeholder-shown:text-xs"
                      >
                        Email Address
                      </label>
                      {errors.email && (
                        <p
                          className="text-xs text-red-500 mt-1"
                          data-ocid="home.inquiry_email_error"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div className="relative">
                      <textarea
                        {...register("message")}
                        id="inq-message"
                        placeholder=" "
                        rows={4}
                        className="peer w-full px-4 pt-5 pb-2 rounded-xl border border-[#E2E8F0] bg-background text-[#0F172A] text-sm outline-none focus:border-[#0A1F44] transition-colors resize-none"
                        data-ocid="home.inquiry_message_textarea"
                      />
                      <label
                        htmlFor="inq-message"
                        className="absolute left-4 top-3.5 text-[#64748B] text-sm pointer-events-none transition-all duration-200 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-[#0A1F44] peer-not-placeholder-shown:top-1.5 peer-not-placeholder-shown:text-xs"
                      >
                        Your Message
                      </label>
                      {errors.message && (
                        <p
                          className="text-xs text-red-500 mt-1"
                          data-ocid="home.inquiry_message_error"
                        >
                          {errors.message.message}
                        </p>
                      )}
                    </div>

                    <motion.button
                      type="submit"
                      disabled={formSubmitting}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-70"
                      style={{
                        background:
                          "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
                      }}
                      data-ocid="home.inquiry_submit_button"
                    >
                      {formSubmitting ? (
                        <>
                          <Loader2
                            className="animate-spin w-4 h-4"
                            aria-label="Loading"
                          />
                          Sending...
                        </>
                      ) : (
                        "Send Inquiry"
                      )}
                    </motion.button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default HomePage;

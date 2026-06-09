import { PublicLayout } from "@/components/public/PublicLayout";
import { fadeUp, spring, staggerContainer } from "@/lib/animations";
import {
  Award,
  BarChart3,
  CheckCircle,
  ChevronRight,
  Eye,
  Home,
  Lightbulb,
  Shield,
  Target,
  Telescope,
  Users,
} from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Milestone {
  year: string;
  title: string;
  description: string;
}

interface CoreValue {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
}

interface Objective {
  text: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const milestones: Milestone[] = [
  {
    year: "2009",
    title: "Founded",
    description:
      "VPCA was established by 42 pioneering brokers committed to bringing order and professionalism to Vadodara's real estate market.",
  },
  {
    year: "2012",
    title: "First Annual Summit",
    description:
      "Hosted Vadodara's first real estate summit, bringing together 200 professionals to discuss market trends and regulatory reforms.",
  },
  {
    year: "2015",
    title: "200+ Members",
    description:
      "Crossed the milestone of 200 verified members, becoming the most recognized broker association in Gujarat's Tier-2 cities.",
  },
  {
    year: "2018",
    title: "Digital Platform Launch",
    description:
      "Launched VPCA's first digital platform, enabling broker collaboration, requirement sharing, and lead management online.",
  },
  {
    year: "2023",
    title: "500+ Members",
    description:
      "Celebrated 500 active members, processing over ₹2,400 crore in property transactions — a testament to collective strength.",
  },
];

const objectives: Objective[] = [
  {
    text: "Promote ethical and transparent real estate practices across Vadodara",
  },
  {
    text: "Provide continuous professional development and certification programs",
  },
  {
    text: "Facilitate inter-broker cooperation through shared listings and requirements",
  },
  {
    text: "Advocate for broker rights and fair regulatory policies with local authorities",
  },
  {
    text: "Support community welfare through social responsibility initiatives",
  },
  {
    text: "Modernize the industry with technology-forward solutions for 21st-century brokers",
  },
];

const coreValues: CoreValue[] = [
  {
    icon: Shield,
    label: "Trust",
    description:
      "Every member upholds the highest standards of client trust and fiduciary responsibility.",
  },
  {
    icon: Eye,
    label: "Transparency",
    description:
      "Open dealings, fair pricing, and honest communication drive our entire network.",
  },
  {
    icon: BarChart3,
    label: "Development",
    description:
      "We invest in knowledge, skills, and tools to help every broker grow their business.",
  },
  {
    icon: Award,
    label: "Integrity",
    description:
      "Our reputation is built on honoring commitments and doing the right thing always.",
  },
  {
    icon: Lightbulb,
    label: "Innovation",
    description:
      "Embracing technology and new ideas to stay ahead in a competitive market.",
  },
  {
    icon: Users,
    label: "Community",
    description:
      "Stronger together — we believe in lifting the entire profession, not just ourselves.",
  },
];

// ─── 3D Tilt Card ────────────────────────────────────────────────────────────
function TiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 12, rotateY: x * 12 });
  }

  function handleMouseLeave() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
      transition={spring}
      style={{ perspective: 1000, transformStyle: "preserve-3d" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Timeline Item ───────────────────────────────────────────────────────────
function TimelineItem({
  milestone,
  index,
  isLeft,
}: {
  milestone: Milestone;
  index: number;
  isLeft: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`relative flex items-center gap-6 mb-12 ${
        isLeft ? "flex-row" : "flex-row-reverse"
      }`}
    >
      {/* Card */}
      <div
        className={`w-5/12 bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(10,31,68,0.06),0_1px_2px_rgba(10,31,68,0.04)] border border-[#E2E8F0] hover:shadow-[0_10px_40px_-10px_rgba(10,31,68,0.15)] transition-shadow duration-300 ${
          isLeft ? "text-right" : "text-left"
        }`}
      >
        <h4
          className="font-bold text-[#0A1F44] text-lg mb-1"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          {milestone.title}
        </h4>
        <p className="text-[#64748B] text-sm leading-relaxed">
          {milestone.description}
        </p>
      </div>

      {/* Center year badge */}
      <div className="absolute left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-[#C9A961] flex items-center justify-center shadow-[0_20px_60px_-15px_rgba(201,169,97,0.25)] z-10">
        <span
          className="text-white text-xs font-bold text-center leading-tight"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {milestone.year}
        </span>
      </div>

      {/* Spacer for the other side */}
      <div className="w-5/12" />
    </motion.div>
  );
}

// ─── Objective Item ───────────────────────────────────────────────────────────
function ObjectiveItem({
  objective,
  index,
}: { objective: Objective; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex items-start gap-3"
      data-ocid={`about.objective.item.${index + 1}`}
    >
      <CheckCircle className="w-6 h-6 text-[#00875A] flex-shrink-0 mt-0.5" />
      <span className="text-[#0F172A] text-base leading-relaxed">
        {objective.text}
      </span>
    </motion.div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function AboutPage() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start end", "end start"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 0.8], ["0%", "100%"]);

  return (
    <PublicLayout>
      {/* SECTION 1 — HERO STRIP */}
      <section
        className="relative h-64 flex items-center justify-center overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0A1F44 0%, #061530 50%, #0A1F44 100%)",
        }}
        data-ocid="about.hero.section"
      >
        {/* Subtle pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="text-center z-10 px-4"
        >
          {/* Breadcrumb */}
          <nav className="flex items-center justify-center gap-1.5 mb-4 text-white/60 text-sm">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#C9A961]">About</span>
          </nav>
          <h1
            className="text-5xl font-extrabold text-white tracking-tight"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            About{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{
                backgroundImage: "linear-gradient(90deg, #C9A961, #e8c97a)",
              }}
            >
              VPCA
            </span>
          </h1>
          <p className="mt-3 text-white/70 text-base max-w-md mx-auto">
            Vadodara Property Consultants Association — Building the Future of
            Real Estate
          </p>
        </motion.div>
      </section>

      {/* SECTION 2 — OVERVIEW */}
      <section className="py-20 bg-white" data-ocid="about.overview.section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Founder photo */}
            <motion.div
              variants={fadeUp}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="relative"
            >
              <div
                className="rounded-2xl overflow-hidden aspect-[3/4] relative shadow-[0_10px_40px_-10px_rgba(10,31,68,0.15)]"
                style={{
                  background:
                    "linear-gradient(135deg, #0A1F44 0%, #142C5C 60%, #00875A 100%)",
                }}
              >
                <img
                  src="/assets/generated/about-founder-hero.dim_800x1067.jpg"
                  alt="VPCA founding members"
                  className="w-full h-full object-cover"
                />
                {/* Gold accent overlay at bottom */}
                <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#0A1F44]/80 to-transparent flex items-end p-6">
                  <span
                    className="text-white text-sm font-medium"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    VPCA Founding Members — 2009
                  </span>
                </div>
              </div>

              {/* Floating stats card */}
              <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-4 shadow-[0_10px_40px_-10px_rgba(10,31,68,0.15)] border border-[#E2E8F0]">
                <div className="text-center">
                  <span
                    className="block text-3xl font-bold text-[#C9A961]"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    15+
                  </span>
                  <span className="text-xs text-[#64748B] uppercase tracking-wider">
                    Years of Trust
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right: Story text */}
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="relative"
            >
              {/* Large display year */}
              <span
                className="absolute -top-8 -left-4 text-8xl font-bold text-[#C9A961] opacity-10 select-none leading-none"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                2009
              </span>

              <motion.p
                variants={fadeUp}
                className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-3"
              >
                VADODARA PROPERTY CONSULTANTS ASSOCIATION
              </motion.p>

              <motion.h2
                variants={fadeUp}
                className="text-4xl font-extrabold text-[#0A1F44] mb-6 relative"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Our Story
              </motion.h2>

              <motion.p
                variants={fadeUp}
                className="text-[#64748B] text-base leading-relaxed mb-4"
              >
                Founded in 2009 by a group of 42 passionate real estate
                professionals, VPCA was born from a shared conviction: that
                Vadodara's property market deserved an organized, ethical, and
                forward-looking community. What started as informal meetups
                became a registered association that now shapes the city's real
                estate landscape.
              </motion.p>

              <motion.p
                variants={fadeUp}
                className="text-[#64748B] text-base leading-relaxed mb-4"
              >
                Today, VPCA stands as the authoritative voice of over 500
                verified property brokers in Vadodara. We provide platforms for
                collaboration, dispute resolution, skill development, and
                advocacy — ensuring every broker in our network can serve their
                clients with confidence and competence.
              </motion.p>

              <motion.p
                variants={fadeUp}
                className="text-[#64748B] text-base leading-relaxed"
              >
                Our journey has been one of persistent growth — from grassroots
                community building to digital innovation, always anchored by the
                timeless values of integrity, transparency, and collective
                progress. We are not just an association; we are a movement that
                is redefining what professional real estate looks like in
                India's Tier-2 cities.
              </motion.p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — VISION & MISSION */}
      <section
        className="py-20"
        style={{
          background: "linear-gradient(180deg, #F8FAFC 0%, #ffffff 100%)",
        }}
        data-ocid="about.vision-mission.section"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-3">
              What Guides Us
            </p>
            <h2
              className="text-4xl font-extrabold text-[#0A1F44]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Vision &amp; Mission
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vision Card */}
            <TiltCard className="h-full">
              <motion.div
                variants={fadeUp}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                className="h-full rounded-2xl p-8 text-white relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #0A1F44 0%, #1e3a8a 100%)",
                }}
                data-ocid="about.vision.card"
              >
                <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-16 translate-x-16" />
                <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/5 translate-y-12 -translate-x-12" />

                <div className="relative z-10">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                    style={{
                      background: "rgba(201,169,97,0.2)",
                      border: "1px solid rgba(201,169,97,0.4)",
                    }}
                  >
                    <Telescope className="w-7 h-7 text-[#C9A961]" />
                  </div>
                  <h3
                    className="text-2xl font-bold mb-4"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Our Vision
                  </h3>
                  <p className="text-white/80 text-base leading-relaxed">
                    To establish Vadodara as the benchmark for professional,
                    ethical, and technology- driven real estate practices in
                    India — where every property transaction is transparent,
                    fair, and backed by a community of trusted professionals.
                  </p>
                </div>
              </motion.div>
            </TiltCard>

            {/* Mission Card */}
            <TiltCard className="h-full">
              <motion.div
                variants={fadeUp}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true, margin: "-50px" }}
                className="h-full rounded-2xl p-8 text-white relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #00875A 0%, #065f46 100%)",
                }}
                data-ocid="about.mission.card"
              >
                <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-16 translate-x-16" />
                <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/5 translate-y-12 -translate-x-12" />

                <div className="relative z-10">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                    style={{
                      background: "rgba(255,255,255,0.15)",
                      border: "1px solid rgba(255,255,255,0.3)",
                    }}
                  >
                    <Target className="w-7 h-7 text-white" />
                  </div>
                  <h3
                    className="text-2xl font-bold mb-4"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Our Mission
                  </h3>
                  <p className="text-white/80 text-base leading-relaxed">
                    To empower every VPCA member with the tools, knowledge,
                    networks, and advocacy they need to thrive — delivering
                    consistent value to clients, elevating industry standards,
                    and fostering a culture where brokers help brokers succeed.
                  </p>
                </div>
              </motion.div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* SECTION 4 — OBJECTIVES */}
      <section className="py-16 bg-white" data-ocid="about.objectives.section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-3">
              What We Stand For
            </p>
            <h2
              className="text-4xl font-extrabold text-[#0A1F44]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Our Objectives
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {objectives.map((obj, i) => (
              <ObjectiveItem
                // biome-ignore lint/suspicious/noArrayIndexKey: sequential stagger by design
                key={i}
                objective={obj}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — PRESIDENT'S MESSAGE */}
      <section
        className="py-20"
        style={{
          background: "linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)",
        }}
        data-ocid="about.president.section"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-8">
              A Word From Our Leader
            </p>
            <h2
              className="text-4xl font-extrabold text-[#0A1F44] mb-12"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              President's Message
            </h2>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-50px" }}
            className="flex flex-col items-center"
          >
            {/* Photo */}
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] border-4 border-[#C9A961] shadow-[0_20px_60px_-15px_rgba(201,169,97,0.35)] flex items-center justify-center mb-8 overflow-hidden">
              <span
                className="text-3xl font-extrabold text-white"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                RM
              </span>
            </div>

            {/* Opening quote */}
            <span className="block text-8xl leading-none font-serif text-[#C9A961] opacity-30 mb-2 select-none">
              &ldquo;
            </span>

            <blockquote
              className="text-xl italic text-[#334155] leading-relaxed mb-4 max-w-2xl"
              data-ocid="about.president.quote"
            >
              In fifteen years, I have watched our city transform. What once was
              a fragmented, unorganized market has become one of the most
              trusted real estate ecosystems in Gujarat. That transformation
              didn't happen by accident — it happened because 500 brokers chose
              to stand together, act with integrity, and put the client first,
              every single time. VPCA isn't just my association. It belongs to
              every member who believed in its potential before the world did.
            </blockquote>

            {/* Closing quote */}
            <span className="block text-8xl leading-none font-serif text-[#C9A961] opacity-30 mb-6 select-none">
              &rdquo;
            </span>

            {/* Signature area */}
            <div>
              <p
                className="font-bold text-xl text-[#0A1F44] mb-1"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Rajesh Mehta
              </p>
              <p className="text-[#64748B] text-sm tracking-wide uppercase">
                President, VPCA
              </p>
              <div className="mt-3 h-0.5 w-16 bg-gradient-to-r from-[#C9A961] to-transparent mx-auto" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 6 — CORE VALUES */}
      <section className="py-20 bg-white" data-ocid="about.values.section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-3">
              What Defines Us
            </p>
            <h2
              className="text-4xl font-extrabold text-[#0A1F44]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Our Values
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {coreValues.map((value, i) => {
              const Icon = value.icon;
              return (
                <motion.div
                  // biome-ignore lint/suspicious/noArrayIndexKey: staggered grid layout
                  key={i}
                  variants={fadeUp}
                  className="group bg-white rounded-2xl p-6 border border-[#E2E8F0] hover:border-[#C9A961] hover:shadow-[0_20px_60px_-15px_rgba(201,169,97,0.25)] transition-all duration-300 cursor-default"
                  data-ocid={`about.value.item.${i + 1}`}
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                    style={{
                      background:
                        "linear-gradient(135deg, #0A1F44 0%, #00875A 100%)",
                    }}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3
                    className="font-bold text-[#0A1F44] text-lg mb-2"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {value.label}
                  </h3>
                  <p className="text-[#64748B] text-sm leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* SECTION 7 — TIMELINE */}
      <section
        className="py-20"
        style={{
          background: "linear-gradient(180deg, #F8FAFC 0%, #ffffff 100%)",
        }}
        data-ocid="about.timeline.section"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00875A] mb-3">
              Since 2009
            </p>
            <h2
              className="text-4xl font-extrabold text-[#0A1F44]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Our Journey
            </h2>
          </motion.div>

          {/* Timeline wrapper */}
          <div className="relative" ref={timelineRef}>
            {/* Animated vertical line */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-0.5 bg-[#E2E8F0]">
              <motion.div
                className="w-full bg-gradient-to-b from-[#C9A961] to-[#00875A] rounded-full origin-top"
                style={{ height: lineHeight }}
              />
            </div>

            {/* Milestone items */}
            <div className="relative">
              {milestones.map((milestone, i) => (
                <TimelineItem
                  // biome-ignore lint/suspicious/noArrayIndexKey: timeline ordered by design
                  key={i}
                  milestone={milestone}
                  index={i}
                  isLeft={i % 2 === 0}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

import { PublicLayout } from "@/components/public/PublicLayout";
import { fadeUp, spring, staggerContainer } from "@/lib/animations";
import { getMembers } from "@/services/api";
import type { Member, MemberType } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Linkedin, Mail, Phone, Users } from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

// ─── Counter Chip ──────────────────────────────────────────────────────────
function CounterChip({ target, label }: { target: number; label: string }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) =>
    Math.floor(v).toLocaleString("en-IN"),
  );
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          animate(count, target, { duration: 1.8, ease: [0.16, 1, 0.3, 1] });
        }
      },
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [count, target, started]);

  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      className="flex items-center gap-3 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2.5 border border-white/20"
    >
      <Users className="w-4 h-4 text-[#C9A961]" />
      <span className="font-mono font-bold text-white text-lg">
        <motion.span>{rounded}</motion.span>+
      </span>
      <span className="text-white/80 text-sm font-medium">{label}</span>
    </motion.div>
  );
}

// ─── Member Card ──────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  "from-[#0A1F44] to-[#142C5C]",
  "from-[#00875A] to-[#006644]",
  "from-[#C9A961] to-[#b8934e]",
  "from-[#7C3AED] to-[#5B21B6]",
  "from-[#DC2626] to-[#B91C1C]",
  "from-[#0A1F44] to-[#00875A]",
  "from-[#C9A961] to-[#0A1F44]",
  "from-[#00875A] to-[#7C3AED]",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");
}

function MemberCard({ member, index }: { member: Member; index: number }) {
  const [hovered, setHovered] = useState(false);
  const gradientClass = AVATAR_COLORS[index % AVATAR_COLORS.length];

  return (
    <motion.div
      variants={fadeUp}
      data-ocid={`members.card.${index + 1}`}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -4, boxShadow: "0 10px 40px -10px rgba(10,31,68,0.15)" }}
      transition={spring}
      className="bg-card rounded-2xl border border-border overflow-hidden cursor-pointer flex flex-col"
    >
      {/* Photo area */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <motion.div
          className={`w-full h-full bg-gradient-to-br ${gradientClass} flex items-center justify-center`}
          animate={{ scale: hovered ? 1.08 : 1 }}
          transition={spring}
        >
          <span className="text-white font-display font-bold text-4xl select-none">
            {getInitials(member.name)}
          </span>
        </motion.div>
        {/* Social overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3"
            >
              {member.socialLinks?.linkedin && (
                <a
                  href={member.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                  aria-label="LinkedIn"
                  data-ocid={`members.linkedin.${index + 1}`}
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              <a
                href={`tel:${member.phone}`}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                aria-label="Call"
                data-ocid={`members.phone.${index + 1}`}
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${member.email}`}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                aria-label="Email"
                data-ocid={`members.email.${index + 1}`}
              >
                <Mail className="w-4 h-4" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Member type badge */}
        {member.memberType === "Founding" && (
          <div className="absolute top-3 left-3 bg-[#C9A961] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            FOUNDING
          </div>
        )}
      </div>
      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="font-bold text-foreground text-base leading-tight truncate">
          {member.name}
        </p>
        <p className="text-sm text-[#64748B] mt-0.5 truncate">
          {member.designation}
        </p>
        <p className="text-xs text-[#00875A] font-medium mt-1 truncate">
          {member.company}
        </p>
        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
          <Link
            to="/member-profiles"
            className="text-sm text-[#0A1F44] hover:text-[#C9A961] font-medium flex items-center gap-1 transition-colors duration-200"
            data-ocid={`members.view_profile.${index + 1}`}
          >
            View Profile
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <span className="text-xs text-muted-foreground">
            {member.yearsExperience}y exp
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────
function MemberSkeleton() {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden animate-pulse">
      <div className="aspect-[3/4] bg-muted" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-2/3" />
      </div>
    </div>
  );
}

// ─── Tab filter definitions ───────────────────────────────────────────────
const TABS: { label: string; value: MemberType | "all" }[] = [
  { label: "Founding Members", value: "Founding" },
  { label: "Executive Committee", value: "Executive Committee" },
  { label: "General Members", value: "General" },
];

// ─── Main Page ────────────────────────────────────────────────────────────
export function MembersPage() {
  const [activeTab, setActiveTab] = useState<MemberType | "all">("Founding");

  const { data: members = [], isLoading } = useQuery<Member[]>({
    queryKey: ["members", activeTab],
    queryFn: () =>
      getMembers(activeTab !== "all" ? { memberType: activeTab } : undefined),
  });

  return (
    <PublicLayout>
      {/* SECTION 1 — Hero Strip */}
      <section
        data-ocid="members.hero.section"
        className="h-64 bg-gradient-to-br from-[#0A1F44] via-[#142C5C] to-[#0A1F44] relative overflow-hidden flex items-center"
      >
        {/* decorative circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute bottom-0 left-1/3 w-96 h-48 rounded-full bg-[#C9A961]/10 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-4"
          >
            <motion.p
              variants={fadeUp}
              className="text-[#C9A961] tracking-widest text-xs font-semibold uppercase"
            >
              Home / <span className="text-white/60">Our Members</span>
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl font-display font-extrabold text-white"
            >
              Our Members
            </motion.h1>
            <div className="flex flex-wrap gap-3 pt-1">
              <CounterChip target={500} label="Members" />
              <CounterChip target={50} label="Years Combined Experience" />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* SECTION 2 — Filter Tabs */}
        <div
          data-ocid="members.filter.tab"
          className="flex items-center gap-1 border-b border-border mb-10 overflow-x-auto pb-px"
        >
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`relative px-4 sm:px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
                activeTab === tab.value
                  ? "text-[#0A1F44]"
                  : "text-[#64748B] hover:text-[#0A1F44]"
              }`}
              data-ocid={`members.tab.${tab.value.toLowerCase().replace(/ /g, "_")}`}
            >
              {tab.label}
              {activeTab === tab.value && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A961] rounded-full"
                  transition={spring}
                />
              )}
            </button>
          ))}
        </div>

        {/* SECTION 3 — Members Grid */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              data-ocid="members.loading_state"
            >
              {Array.from({ length: 4 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                <MemberSkeleton key={i} />
              ))}
            </motion.div>
          ) : members.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
              data-ocid="members.empty_state"
            >
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold text-foreground">
                No members in this category yet
              </p>
              <p className="text-muted-foreground mt-1">
                Check back soon as we grow our network
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              data-ocid="members.grid"
            >
              {members.map((member, i) => (
                <MemberCard key={member.id} member={member} index={i} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* SECTION 4 — CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-20 bg-gradient-to-r from-[#C9A961] to-yellow-500 rounded-2xl p-12 text-center"
          data-ocid="members.cta.section"
        >
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0A1F44] mb-4">
            Become a Member
          </h2>
          <p className="text-[#0A1F44]/80 text-lg max-w-xl mx-auto mb-8">
            Join 500+ verified brokers driving unity, growth, and excellence in
            Vadodara's property market. Unlock exclusive listings, leads, and
            industry insights.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#0A1F44] text-white rounded-xl px-8 py-4 font-semibold text-base hover:bg-[#142C5C] transition-colors duration-200"
            data-ocid="members.apply_now.primary_button"
          >
            Apply Now
            <ChevronRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </PublicLayout>
  );
}

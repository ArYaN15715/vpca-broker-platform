import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { fadeUp, spring, staggerContainer } from "@/lib/animations";
import { getMembers } from "@/services/api";
import type { Member } from "@/types";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const PAGE_SIZE = 6;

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

const LOCATIONS = ["All", "Vadodara", "Alkapuri", "Satellite"];
const SPECIALIZATIONS = ["All", "Residential", "Commercial", "Luxury"];
const EXPERIENCE = ["All", "2+ Years", "5+ Years"];

function matchesExperience(years: number, filter: string) {
  if (filter === "2+ Years") return years >= 2;
  if (filter === "5+ Years") return years >= 5;
  return true;
}

// ─── Profile Sheet ─────────────────────────────────────────────────────────
function ProfileSheet({
  member,
  open,
  onClose,
  colorIdx,
}: {
  member: Member | null;
  open: boolean;
  onClose: () => void;
  colorIdx: number;
}) {
  if (!member) return null;
  const gradientClass = AVATAR_COLORS[colorIdx % AVATAR_COLORS.length];
  const memberSince = new Date(member.joinedAt).getFullYear();

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto p-0"
        data-ocid="member_profiles.profile.sheet"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{member.name} — Profile</SheetTitle>
        </SheetHeader>
        {/* Avatar banner */}
        <div
          className={`h-48 bg-gradient-to-br ${gradientClass} relative flex items-end p-6`}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            aria-label="Close"
            data-ocid="member_profiles.profile.close_button"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center">
            <span className="text-white font-display font-bold text-2xl">
              {getInitials(member.name)}
            </span>
          </div>
        </div>
        {/* Content */}
        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">
              {member.name}
            </h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              {member.designation}
            </p>
            <span className="inline-block mt-2 bg-[#0A1F44]/10 text-[#0A1F44] rounded-full px-3 py-0.5 text-xs font-semibold">
              {member.company}
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-xl p-3 text-center">
              <p className="text-lg font-mono font-bold text-foreground">
                {member.yearsExperience}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                Yrs Exp
              </p>
            </div>
            <div className="bg-muted/50 rounded-xl p-3 text-center">
              <p className="text-lg font-mono font-bold text-foreground">
                {memberSince}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                Member Since
              </p>
            </div>
            <div className="bg-muted/50 rounded-xl p-3 text-center">
              <p className="text-lg font-mono font-bold text-[#00875A]">
                {member.memberType === "Founding"
                  ? "★"
                  : member.memberType === "Executive Committee"
                    ? "EC"
                    : "GM"}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                Status
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Contact
            </p>
            <a
              href={`tel:${member.phone}`}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group"
              data-ocid="member_profiles.profile.phone_link"
            >
              <div className="w-8 h-8 rounded-lg bg-[#00875A]/10 flex items-center justify-center">
                <Phone className="w-4 h-4 text-[#00875A]" />
              </div>
              <span className="text-sm text-foreground group-hover:text-[#0A1F44]">
                {member.phone}
              </span>
            </a>
            <a
              href={`mailto:${member.email}`}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group"
              data-ocid="member_profiles.profile.email_link"
            >
              <div className="w-8 h-8 rounded-lg bg-[#0A1F44]/10 flex items-center justify-center">
                <Mail className="w-4 h-4 text-[#0A1F44]" />
              </div>
              <span className="text-sm text-foreground group-hover:text-[#0A1F44]">
                {member.email}
              </span>
            </a>
            <div className="flex items-center gap-3 p-3 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-[#C9A961]/10 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-[#C9A961]" />
              </div>
              <span className="text-sm text-foreground">{member.location}</span>
            </div>
          </div>

          {/* Specializations */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Specializations
            </p>
            <div className="flex flex-wrap gap-2">
              {member.specializations.map((s) => (
                <Badge
                  key={s}
                  variant="outline"
                  className="rounded-full bg-[#F8FAFC] text-[#0A1F44] border-[#E2E8F0] text-xs"
                >
                  {s}
                </Badge>
              ))}
            </div>
          </div>

          {/* Member type */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Association Role
            </p>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C9A961]" />
              <span className="text-sm font-medium text-foreground">
                {member.memberType} Member
              </span>
            </div>
          </div>

          {/* CTA */}
          <a
            href={`tel:${member.phone}`}
            className="flex items-center justify-center gap-2 w-full bg-[#0A1F44] hover:bg-[#142C5C] text-white rounded-xl py-3 font-semibold text-sm transition-colors"
            data-ocid="member_profiles.profile.contact_button"
          >
            <Phone className="w-4 h-4" />
            Contact {member.name.split(" ")[0]}
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Grid Card ──────────────────────────────────────────────────────────────
function MemberGridCard({
  member,
  index,
  onView,
}: {
  member: Member;
  index: number;
  onView: (member: Member, idx: number) => void;
}) {
  const gradientClass = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <motion.div
      variants={fadeUp}
      data-ocid={`member_profiles.card.${index + 1}`}
      whileHover={{ y: -2, boxShadow: "0 8px 30px -8px rgba(10,31,68,0.12)" }}
      transition={spring}
      className="bg-card rounded-2xl border border-border p-5 flex flex-col gap-4"
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0`}
        >
          <span className="text-white font-display font-bold text-lg">
            {getInitials(member.name)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-foreground truncate">{member.name}</p>
          <p className="text-sm text-[#64748B] truncate">
            {member.designation}
          </p>
          <span className="inline-block mt-1 bg-[#0A1F44]/10 text-[#0A1F44] rounded-full px-2 py-0.5 text-[11px] font-semibold">
            {member.company}
          </span>
        </div>
      </div>
      {/* Contact icons */}
      <div className="flex items-center gap-2">
        <a
          href={`tel:${member.phone}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-[#64748B] hover:text-[#00875A] transition-colors"
          aria-label="Phone"
          data-ocid={`member_profiles.phone.${index + 1}`}
        >
          <Phone className="w-4 h-4" />
        </a>
        <a
          href={`mailto:${member.email}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-[#64748B] hover:text-[#00875A] transition-colors"
          aria-label="Email"
          data-ocid={`member_profiles.email.${index + 1}`}
        >
          <Mail className="w-4 h-4" />
        </a>
        <a
          href={`https://wa.me/${member.phone}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-[#64748B] hover:text-[#00875A] transition-colors"
          aria-label="WhatsApp"
          data-ocid={`member_profiles.whatsapp.${index + 1}`}
        >
          <MessageCircle className="w-4 h-4" />
        </a>
      </div>
      {/* Specialization tags */}
      <div className="flex flex-wrap gap-1.5">
        {member.specializations.slice(0, 3).map((s) => (
          <span
            key={s}
            className="rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] text-[11px] px-2.5 py-0.5"
          >
            {s}
          </span>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onView(member, index)}
        className="w-full rounded-xl text-[#0A1F44] border-[#0A1F44]/20 hover:bg-[#0A1F44] hover:text-white transition-colors"
        data-ocid={`member_profiles.view_profile.${index + 1}`}
      >
        View Full Profile
      </Button>
    </motion.div>
  );
}

// ─── List Row ───────────────────────────────────────────────────────────────
function MemberListRow({
  member,
  index,
  onView,
}: {
  member: Member;
  index: number;
  onView: (member: Member, idx: number) => void;
}) {
  const gradientClass = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <motion.div
      variants={fadeUp}
      data-ocid={`member_profiles.row.${index + 1}`}
      whileHover={{ backgroundColor: "rgba(10,31,68,0.02)" }}
      className="flex items-center gap-4 p-4 border-b border-border last:border-0"
    >
      <div
        className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0`}
      >
        <span className="text-white font-bold text-sm">
          {getInitials(member.name)}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-bold text-foreground text-sm">{member.name}</p>
          <span className="bg-[#0A1F44]/10 text-[#0A1F44] rounded-full px-2 py-0.5 text-[11px] font-semibold">
            {member.company}
          </span>
        </div>
        <p className="text-xs text-[#64748B]">
          {member.designation} · {member.location}
        </p>
      </div>
      <div className="hidden sm:flex gap-1">
        {member.specializations.slice(0, 2).map((s) => (
          <span
            key={s}
            className="rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] px-2.5 py-0.5 text-[#64748B]"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1 ml-auto">
        <a
          href={`tel:${member.phone}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-[#64748B] hover:text-[#00875A] transition-colors"
          aria-label="Phone"
        >
          <Phone className="w-4 h-4" />
        </a>
        <a
          href={`mailto:${member.email}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-[#64748B] hover:text-[#00875A] transition-colors"
          aria-label="Email"
        >
          <Mail className="w-4 h-4" />
        </a>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(member, index)}
          className="text-xs text-[#0A1F44] hover:bg-[#0A1F44]/5"
          data-ocid={`member_profiles.row.view.${index + 1}`}
        >
          View
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl border border-border p-5 animate-pulse space-y-4">
      <div className="flex gap-4">
        <div className="w-16 h-16 rounded-full bg-muted" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-2/3" />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="w-8 h-8 bg-muted rounded-lg" />
        <div className="w-8 h-8 bg-muted rounded-lg" />
        <div className="w-8 h-8 bg-muted rounded-lg" />
      </div>
      <div className="h-9 bg-muted rounded-xl" />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────
export function MemberProfilesPage() {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [specFilter, setSpecFilter] = useState("All");
  const [expFilter, setExpFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  // 🔌 BACKEND HOOK: Replace with actual API
  const { data: allMembers = [], isLoading } = useQuery<Member[]>({
    queryKey: ["members", "all"],
    queryFn: () => getMembers(),
  });

  // Client-side filtering
  const filtered = allMembers.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.company.toLowerCase().includes(q);
    const matchLoc =
      locationFilter === "All" ||
      m.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchSpec =
      specFilter === "All" ||
      m.specializations.some((s) =>
        s.toLowerCase().includes(specFilter.toLowerCase()),
      );
    const matchExp = matchesExperience(m.yearsExperience, expFilter);
    return matchSearch && matchLoc && matchSpec && matchExp;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleView(member: Member, idx: number) {
    setSelectedMember(member);
    setSelectedIdx(idx);
    setSheetOpen(true);
  }

  function resetFilters() {
    setSearch("");
    setLocationFilter("All");
    setSpecFilter("All");
    setExpFilter("All");
    setPage(1);
  }

  return (
    <PublicLayout>
      {/* Header strip */}
      <section className="bg-gradient-to-br from-[#0A1F44] to-[#142C5C] py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-2"
          >
            <motion.p
              variants={fadeUp}
              className="text-[#C9A961] tracking-widest text-xs font-semibold uppercase"
            >
              Home / <span className="text-white/60">Member Directory</span>
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="text-4xl font-display font-extrabold text-white"
            >
              Member Directory
            </motion.h1>
            <motion.p variants={fadeUp} className="text-white/60 text-base">
              Browse and connect with verified VPCA brokers across Vadodara
            </motion.p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search + view toggle */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or company..."
              className="w-full pl-9 pr-4 py-2.5 border border-input rounded-xl text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[#0A1F44]/20 focus:border-[#0A1F44]"
              data-ocid="member_profiles.search_input"
            />
          </div>
          <div className="flex gap-1 p-1 bg-muted/50 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "grid"
                  ? "bg-white shadow-sm text-[#0A1F44]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="Grid view"
              data-ocid="member_profiles.grid_view.toggle"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === "list"
                  ? "bg-white shadow-sm text-[#0A1F44]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="List view"
              data-ocid="member_profiles.list_view.toggle"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter chips */}
        <div
          className="flex flex-wrap gap-3 mb-8"
          data-ocid="member_profiles.filters.section"
        >
          {/* Location */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground font-medium">
              Location:
            </span>
            {LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  setLocationFilter(loc);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  locationFilter === loc
                    ? "bg-[#0A1F44] text-white border-[#0A1F44]"
                    : "bg-background text-[#64748B] border-[#E2E8F0] hover:border-[#0A1F44]/40"
                }`}
                data-ocid={`member_profiles.location_filter.${loc.toLowerCase()}`}
              >
                {loc}
              </button>
            ))}
          </div>
          {/* Specialization */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground font-medium">
              Spec:
            </span>
            {SPECIALIZATIONS.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => {
                  setSpecFilter(spec);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  specFilter === spec
                    ? "bg-[#00875A] text-white border-[#00875A]"
                    : "bg-background text-[#64748B] border-[#E2E8F0] hover:border-[#00875A]/40"
                }`}
                data-ocid={`member_profiles.spec_filter.${spec.toLowerCase()}`}
              >
                {spec}
              </button>
            ))}
          </div>
          {/* Experience */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground font-medium">
              Exp:
            </span>
            {EXPERIENCE.map((exp) => (
              <button
                key={exp}
                type="button"
                onClick={() => {
                  setExpFilter(exp);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  expFilter === exp
                    ? "bg-[#C9A961] text-white border-[#C9A961]"
                    : "bg-background text-[#64748B] border-[#E2E8F0] hover:border-[#C9A961]/40"
                }`}
                data-ocid={`member_profiles.exp_filter.${exp.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
              >
                {exp}
              </button>
            ))}
          </div>
        </div>

        {/* Count + reset */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filtered.length}
            </span>{" "}
            members
          </p>
          {(search ||
            locationFilter !== "All" ||
            specFilter !== "All" ||
            expFilter !== "All") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#0A1F44] hover:text-[#C9A961] font-medium flex items-center gap-1 transition-colors"
              data-ocid="member_profiles.reset_filters.button"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              data-ocid="member_profiles.loading_state"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                <SkeletonCard key={i} />
              ))}
            </motion.div>
          ) : paginated.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
              data-ocid="member_profiles.empty_state"
            >
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold text-foreground">
                No members match your search
              </p>
              <p className="text-muted-foreground mt-1">
                Try adjusting your filters
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-sm text-[#0A1F44] hover:text-[#C9A961] font-medium transition-colors"
              >
                Clear all filters
              </button>
            </motion.div>
          ) : viewMode === "grid" ? (
            <motion.div
              key={`grid-${page}`}
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              data-ocid="member_profiles.grid"
            >
              {paginated.map((member, i) => (
                <MemberGridCard
                  key={member.id}
                  member={member}
                  index={(page - 1) * PAGE_SIZE + i}
                  onView={handleView}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`list-${page}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-card rounded-2xl border border-border overflow-hidden"
              data-ocid="member_profiles.list"
            >
              {paginated.map((member, i) => (
                <MemberListRow
                  key={member.id}
                  member={member}
                  index={(page - 1) * PAGE_SIZE + i}
                  onView={handleView}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {!isLoading && filtered.length > PAGE_SIZE && (
          <div
            className="flex items-center justify-between mt-8"
            data-ocid="member_profiles.pagination.section"
          >
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-2 rounded-xl border border-border text-sm font-medium text-foreground disabled:opacity-40 hover:bg-muted/50 transition-colors"
                data-ocid="member_profiles.pagination_prev"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        page === pageNum
                          ? "bg-[#0A1F44] text-white"
                          : "hover:bg-muted text-muted-foreground"
                      }`}
                      data-ocid={`member_profiles.page_button.${pageNum}`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}
              </div>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-2 rounded-xl border border-border text-sm font-medium text-foreground disabled:opacity-40 hover:bg-muted/50 transition-colors"
                data-ocid="member_profiles.pagination_next"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile Sheet */}
      <ProfileSheet
        member={selectedMember}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        colorIdx={selectedIdx}
      />
    </PublicLayout>
  );
}

import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkeletonRequirementCard } from "@/components/shared/SkeletonCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getBuyerRequirements } from "@/services/api";
import type { BuyerRequirement } from "@/types";
import {
  BadgeCheck,
  Building2,
  Home,
  MapPin,
  PlusIcon,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

function formatBudget(min: number, max: number) {
  const fmt = (n: number) =>
    n >= 10000000
      ? `₹${(n / 10000000).toFixed(1)}Cr`
      : n >= 100000
        ? `₹${(n / 100000).toFixed(0)}L`
        : `₹${n.toLocaleString()}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function isNewRequirement(createdAt: string) {
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
  return diffHours <= 24;
}

function isPremiumBudget(min: number, max: number) {
  return max >= 50000000 || min >= 30000000;
}

const PROPERTY_TYPE_ICONS: Record<string, React.ReactNode> = {
  Apartment: <Building2 className="w-3.5 h-3.5" />,
  Villa: <Home className="w-3.5 h-3.5" />,
  Office: <Building2 className="w-3.5 h-3.5" />,
  Shop: <Building2 className="w-3.5 h-3.5" />,
  Plot: <MapPin className="w-3.5 h-3.5" />,
  Bungalow: <Home className="w-3.5 h-3.5" />,
};

const LOCATION_OPTIONS = [
  "All",
  "Alkapuri",
  "Gotri",
  "Vasna",
  "Fatehgunj",
  "Karelibaug",
  "Manjalpur",
  "Nizampura",
  "Tandalja",
  "Waghodia",
];
const BUDGET_OPTIONS = [
  "All",
  "Under ₹50L",
  "₹50L – ₹1Cr",
  "₹1Cr – ₹2Cr",
  "₹2Cr – ₹5Cr",
  "₹5Cr+",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<BuyerRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterLocation, setFilterLocation] = useState("All");
  const [filterBudget, setFilterBudget] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [filterBhk, setFilterBhk] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    location: "",
    propertyType: "Apartment",
    bhk: "2BHK",
    budgetMin: "",
    budgetMax: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/requirements
    getBuyerRequirements().then((data) => {
      setRequirements(data);
      setLoading(false);
    });
  }, []);

  const filtered = requirements.filter((r) => {
    const matchType = filterType === "All" || r.propertyType === filterType;
    const matchLocation =
      filterLocation === "All" ||
      r.location.some((l) =>
        l.toLowerCase().includes(filterLocation.toLowerCase()),
      );
    const matchBhk = filterBhk === "All" || r.bhk === filterBhk;
    const matchBudget = (() => {
      if (filterBudget === "All") return true;
      const avg = (r.budget.min + r.budget.max) / 2;
      if (filterBudget === "Under ₹50L") return avg < 5000000;
      if (filterBudget === "₹50L – ₹1Cr")
        return avg >= 5000000 && avg < 10000000;
      if (filterBudget === "₹1Cr – ₹2Cr")
        return avg >= 10000000 && avg < 20000000;
      if (filterBudget === "₹2Cr – ₹5Cr")
        return avg >= 20000000 && avg < 50000000;
      if (filterBudget === "₹5Cr+") return avg >= 50000000;
      return true;
    })();
    const matchSearch =
      !search ||
      r.location.some((l) => l.toLowerCase().includes(search.toLowerCase())) ||
      r.postedBy.toLowerCase().includes(search.toLowerCase());
    return matchType && matchLocation && matchBhk && matchBudget && matchSearch;
  });

  const activeFilterCount = [
    filterLocation,
    filterBudget,
    filterType,
    filterBhk,
  ].filter((f) => f !== "All").length;

  function clearAllFilters() {
    setFilterLocation("All");
    setFilterBudget("All");
    setFilterType("All");
    setFilterBhk("All");
    setSearch("");
  }

  async function handleAdd() {
    setSubmitting(true);
    try {
      // 🔌 BACKEND HOOK: Replace with actual API — POST /api/requirements
      await new Promise((r) => setTimeout(r, 600));
      const newReq: BuyerRequirement = {
        id: `req-${Date.now()}`,
        buyerInitials: "YO",
        budget: {
          min: Number(form.budgetMin) || 0,
          max: Number(form.budgetMax) || 0,
        },
        location: form.location
          .split(",")
          .map((l) => l.trim())
          .filter(Boolean),
        propertyType: form.propertyType as BuyerRequirement["propertyType"],
        bhk: form.bhk,
        transaction: "Buy",
        notes: form.notes,
        postedBy: "You",
        postedById: "broker-001",
        isVerified: false,
        createdAt: new Date().toISOString(),
      };
      setRequirements((prev) => [newReq, ...prev]);
      setAddOpen(false);
      setForm({
        location: "",
        propertyType: "Apartment",
        bhk: "2BHK",
        budgetMin: "",
        budgetMax: "",
        notes: "",
      });
      toast.success("Requirement posted!");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6" data-ocid="requirements.page">
        {/* ─── Premium Header Section ─────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
              <span className="text-gradient-navy">Buyer Requirements</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg leading-relaxed">
              Match your properties with active buyer requirements from VPCA
              brokers
            </p>
            {/* Animated counter pills */}
            <div className="flex items-center gap-3 pt-1">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0A1F44]/5 dark:bg-[#C9A961]/10 border border-[#0A1F44]/10 dark:border-[#C9A961]/20"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C9A961]" />
                <span className="text-xs font-semibold text-[#0A1F44] dark:text-[#C9A961]">
                  {requirements.length} Total
                </span>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800"
              >
                <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {requirements.filter((r) => r.isVerified).length} Verified
                </span>
              </motion.div>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
          >
            <Button
              onClick={() => setAddOpen(true)}
              className="bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 rounded-xl h-11 px-5"
              data-ocid="requirements.add_button"
            >
              <PlusIcon className="w-4 h-4 mr-1.5" /> Post Requirement
            </Button>
          </motion.div>
        </motion.div>

        {/* ─── Sticky Filter Bar ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-background/80 backdrop-blur-xl border-y border-border/50"
          data-ocid="requirements.filters"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Search */}
            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by location or broker…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 rounded-xl bg-card border-border/60 focus:border-[#0A1F44]/30 focus:ring-2 focus:ring-[#0A1F44]/10"
                data-ocid="requirements.search_input"
              />
            </div>

            {/* Chip filters — horizontal scrollable on mobile */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide w-full sm:w-auto pb-1 sm:pb-0">
              {/* Location chips */}
              {LOCATION_OPTIONS.slice(0, 6).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() =>
                    setFilterLocation(loc === filterLocation ? "All" : loc)
                  }
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    filterLocation === loc
                      ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                      : "bg-card border border-border/60 text-muted-foreground hover:border-[#0A1F44]/30 hover:text-foreground"
                  }`}
                  data-ocid={`requirements.filter_location_${loc.toLowerCase()}`}
                >
                  {loc}
                </button>
              ))}

              {/* Budget chips */}
              {BUDGET_OPTIONS.slice(1, 4).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() =>
                    setFilterBudget(b === filterBudget ? "All" : b)
                  }
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    filterBudget === b
                      ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                      : "bg-card border border-border/60 text-muted-foreground hover:border-[#0A1F44]/30 hover:text-foreground"
                  }`}
                  data-ocid={`requirements.filter_budget_${b.replace(/[^a-z0-9]/gi, "_").toLowerCase()}`}
                >
                  {b}
                </button>
              ))}

              {/* Type chips */}
              {["Apartment", "Villa", "Plot"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t === filterType ? "All" : t)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    filterType === t
                      ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                      : "bg-card border border-border/60 text-muted-foreground hover:border-[#0A1F44]/30 hover:text-foreground"
                  }`}
                  data-ocid={`requirements.filter_type_${t.toLowerCase()}`}
                >
                  {t}
                </button>
              ))}

              {/* BHK chips */}
              {["2BHK", "3BHK", "4BHK"].map((bhk) => (
                <button
                  key={bhk}
                  type="button"
                  onClick={() => setFilterBhk(bhk === filterBhk ? "All" : bhk)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    filterBhk === bhk
                      ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                      : "bg-card border border-border/60 text-muted-foreground hover:border-[#0A1F44]/30 hover:text-foreground"
                  }`}
                  data-ocid={`requirements.filter_bhk_${bhk.toLowerCase()}`}
                >
                  {bhk}
                </button>
              ))}

              {/* Clear all */}
              {activeFilterCount > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  type="button"
                  onClick={clearAllFilters}
                  className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                  data-ocid="requirements.clear_filters"
                >
                  <X className="w-3 h-3" /> Clear ({activeFilterCount})
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ─── Content Area ───────────────────────────────────────── */}
        {loading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            data-ocid="requirements.loading_state"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
              <SkeletonRequirementCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching requirements"
            description="Try adjusting your filters or search terms to find what you're looking for."
            actionLabel="Clear Filters"
            onAction={clearAllFilters}
            data-ocid="requirements.empty_state"
          />
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            data-ocid="requirements.grid"
          >
            {filtered.map((req, i) => {
              const isNew = isNewRequirement(req.createdAt);
              const isPremium = isPremiumBudget(req.budget.min, req.budget.max);
              return (
                <motion.div
                  key={req.id}
                  variants={cardVariants}
                  layout
                  className="group relative bg-card border border-border/60 rounded-2xl p-5 flex flex-col gap-4 hover:border-[#0A1F44]/20 dark:hover:border-[#C9A961]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-premium"
                  data-ocid={`requirements.item.${i + 1}`}
                >
                  {/* Gradient border glow on hover */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(10,31,68,0.06) 0%, rgba(201,169,97,0.08) 100%)",
                      padding: "1px",
                      mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                      maskComposite: "exclude",
                      WebkitMaskComposite: "xor",
                    }}
                  />

                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Buyer initials avatar with gradient */}
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#C9A961] flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {req.buyerInitials}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-foreground">
                          Buyer {req.buyerInitials}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {req.transaction}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isNew && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-600 dark:text-red-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-dot" />
                          New
                        </span>
                      )}
                      {isPremium && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-600 dark:text-amber-400">
                          <Sparkles className="w-3 h-3" />
                          Premium
                        </span>
                      )}
                      {req.isVerified && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <BadgeCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="space-y-0.5">
                    <p className="text-[28px] sm:text-[32px] font-mono font-bold text-[#0A1F44] dark:text-foreground leading-none tracking-tight">
                      {formatBudget(req.budget.min, req.budget.max)}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Budget
                    </p>
                  </div>

                  {/* Chips */}
                  <div className="flex flex-wrap gap-2">
                    {req.location.slice(0, 2).map((l) => (
                      <span
                        key={l}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#0A1F44]/5 dark:bg-[#0A1F44]/20 text-[#0A1F44] dark:text-[#C9A961] rounded-lg border border-[#0A1F44]/10 dark:border-[#C9A961]/20"
                      >
                        <MapPin className="w-3 h-3" />
                        {l}
                      </span>
                    ))}
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-muted/60 text-muted-foreground rounded-lg border border-border/40">
                      {PROPERTY_TYPE_ICONS[req.propertyType] || (
                        <Building2 className="w-3 h-3" />
                      )}
                      {req.propertyType}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-muted/60 text-muted-foreground rounded-lg border border-border/40">
                      <Home className="w-3 h-3" />
                      {req.bhk}
                    </span>
                  </div>

                  {/* Notes */}
                  {req.notes && (
                    <p className="text-sm text-muted-foreground italic line-clamp-2 leading-relaxed">
                      "{req.notes}"
                    </p>
                  )}

                  {/* Card Footer */}
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] flex items-center justify-center text-white text-[10px] font-bold">
                        {req.postedBy.charAt(0)}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Posted by{" "}
                        <span className="font-medium text-foreground">
                          {req.postedBy}
                        </span>
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="text-xs h-9 px-4 rounded-xl bg-gradient-to-r from-[#C9A961] to-[#D4B978] hover:from-[#D4B978] hover:to-[#E0C88A] text-[#0A1F44] font-semibold shadow-md shadow-[#C9A961]/20 hover:shadow-lg hover:shadow-[#C9A961]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                      onClick={() =>
                        toast.info("Property matching coming soon")
                      }
                      data-ocid={`requirements.match_button.${i + 1}`}
                    >
                      Match Property
                      <Sparkles className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Add Requirement Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent data-ocid="requirements.add_dialog">
          <DialogHeader>
            <DialogTitle>Post New Requirement</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="req-loc">Locations (comma-separated)</Label>
              <Input
                id="req-loc"
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder="e.g. Alkapuri, Gotri"
                data-ocid="requirements.location_input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Property Type</Label>
                <Select
                  value={form.propertyType}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, propertyType: v }))
                  }
                >
                  <SelectTrigger
                    className="mt-1"
                    data-ocid="requirements.property_type_select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Apartment",
                      "Villa",
                      "Office",
                      "Shop",
                      "Plot",
                      "Bungalow",
                    ].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="req-bhk">BHK / Size</Label>
                <Input
                  id="req-bhk"
                  value={form.bhk}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, bhk: e.target.value }))
                  }
                  placeholder="e.g. 3BHK"
                  className="mt-1"
                  data-ocid="requirements.bhk_input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="req-min">Budget Min (₹)</Label>
                <Input
                  id="req-min"
                  type="number"
                  value={form.budgetMin}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, budgetMin: e.target.value }))
                  }
                  placeholder="5000000"
                  className="mt-1"
                  data-ocid="requirements.budget_min_input"
                />
              </div>
              <div>
                <Label htmlFor="req-max">Budget Max (₹)</Label>
                <Input
                  id="req-max"
                  type="number"
                  value={form.budgetMax}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, budgetMax: e.target.value }))
                  }
                  placeholder="10000000"
                  className="mt-1"
                  data-ocid="requirements.budget_max_input"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="req-notes">Notes</Label>
              <Textarea
                id="req-notes"
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Any specific requirements…"
                rows={3}
                data-ocid="requirements.notes_textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddOpen(false)}
              data-ocid="requirements.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAdd}
              disabled={submitting || !form.location}
              className="bg-[#0A1F44] hover:bg-[#142C5C] text-white"
              data-ocid="requirements.submit_button"
            >
              {submitting ? "Posting…" : "Post Requirement"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

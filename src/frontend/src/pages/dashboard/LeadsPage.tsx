import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { convertLeadToDeal, getLeads } from "@/services/api";
import type { Lead, LeadSource, LeadStatus } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  ChevronRight,
  Clock,
  FilterX,
  Flame,
  InboxIcon,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Snowflake,
  StickyNote,
  Sun,
  TrendingUp,
  UserCheck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const STATUS_STRIP: Record<LeadStatus, string> = {
  Hot: "bg-red-500",
  Warm: "bg-amber-500",
  "Follow Up": "bg-amber-400",
  Cold: "bg-blue-400",
  Closed: "bg-muted-foreground",
};

const STATUS_ICON: Record<LeadStatus, typeof Flame> = {
  Hot: Flame,
  Warm: Sun,
  "Follow Up": Clock,
  Cold: Snowflake,
  Closed: TrendingUp,
};

function formatBudget(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function AnimatedCounter({
  value,
  duration = 1.2,
}: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) {
      setDisplay(value);
      return;
    }
    hasAnimated.current = true;
    const startTime = performance.now();
    const startValue = 0;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(startValue + (value - startValue) * eased);
      setDisplay(current);
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span ref={ref}>{display.toLocaleString("en-IN")}</span>;
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  delay = 0,
}: {
  label: string;
  value: number;
  icon: typeof Flame;
  accent: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group relative bg-card border border-border rounded-2xl px-5 py-4 flex items-center gap-4 min-w-0 cursor-default hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
      data-ocid={`leads.stat.${label.toLowerCase().replace(/\s/g, "_")}`}
    >
      <div
        className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${accent}`}
      >
        <Icon className="w-5 h-5 text-white" strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <span className="font-mono font-bold text-2xl text-foreground leading-none tracking-tight tabular-nums">
          <AnimatedCounter value={value} />
        </span>
        <span className="block text-[11px] text-muted-foreground uppercase tracking-wider font-medium mt-1">
          {label}
        </span>
      </div>
    </motion.div>
  );
}

function LeadCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden skeleton-shimmer">
      <div className="flex">
        <div className="w-1 bg-muted flex-shrink-0" />
        <div className="flex-1 p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3 w-full" />
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LeadsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");

  // 🔌 BACKEND HOOK: getLeads()
  const {
    data: leads = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["leads", statusFilter, sourceFilter],
    queryFn: () =>
      getLeads({
        status: statusFilter !== "all" ? statusFilter : undefined,
        source: sourceFilter !== "all" ? sourceFilter : undefined,
      }),
  });

  const qc = useQueryClient();
  const convertMutation = useMutation({
    mutationFn: (leadId: string) => convertLeadToDeal(leadId),
    onSuccess: () => {
      toast.success("Lead converted to deal!");
      qc.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: () => toast.error("Failed to convert lead."),
  });

  const hotCount = leads.filter((l) => l.status === "Hot").length;
  const warmCount = leads.filter((l) => l.status === "Warm").length;
  const coldCount = leads.filter((l) => l.status === "Cold").length;
  const total = leads.length;
  const conversionRate =
    total > 0
      ? Math.round(
          (leads.filter((l) => l.status === "Closed").length / total) * 100,
        )
      : 0;

  const filteredLeads =
    activeTab === "all" ? leads : leads.filter((l) => l.status === activeTab);

  const hasFilters = statusFilter !== "all" || sourceFilter !== "all";

  const clearFilters = () => {
    setStatusFilter("all");
    setSourceFilter("all");
    setActiveTab("all");
  };

  const tabs = [
    { key: "all", label: "All Leads", count: total },
    { key: "Hot", label: "Hot", count: hotCount },
    { key: "Warm", label: "Warm", count: warmCount },
    {
      key: "Follow Up",
      label: "Follow Up",
      count: leads.filter((l) => l.status === "Follow Up").length,
    },
    { key: "Cold", label: "Cold", count: coldCount },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8" data-ocid="leads.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="font-display font-bold text-3xl text-foreground tracking-tight">
              Leads
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Manage and track your sales pipeline
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-xl border-border text-muted-foreground hover:text-foreground hover:bg-muted/60"
            >
              <FilterX className="w-3.5 h-3.5 mr-1.5" />
              Export
            </Button>
            <Button
              size="sm"
              className="h-9 rounded-xl bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 transition-all duration-300 hover:-translate-y-0.5"
            >
              <ChevronRight className="w-3.5 h-3.5 mr-1.5 rotate-[-90deg]" />
              Add Lead
            </Button>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
          data-ocid="leads.stats"
        >
          <StatCard
            label="Total Leads"
            value={total}
            icon={InboxIcon}
            accent="bg-gradient-to-br from-[#0A1F44] to-[#142C5C]"
            delay={0}
          />
          <StatCard
            label="Hot Leads"
            value={hotCount}
            icon={Flame}
            accent="bg-gradient-to-br from-red-500 to-red-600"
            delay={0.08}
          />
          <StatCard
            label="Warm Leads"
            value={warmCount}
            icon={Sun}
            accent="bg-gradient-to-br from-amber-500 to-orange-500"
            delay={0.16}
          />
          <StatCard
            label="Cold Leads"
            value={coldCount}
            icon={Snowflake}
            accent="bg-gradient-to-br from-blue-400 to-blue-500"
            delay={0.24}
          />
          <StatCard
            label="Conversion Rate"
            value={conversionRate}
            icon={TrendingUp}
            accent="bg-gradient-to-br from-emerald-500 to-emerald-600"
            delay={0.32}
          />
        </div>

        {/* Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          {/* Status Tabs */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1"
            data-ocid="leads.filters"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.key
                    ? "bg-[#0A1F44] text-white shadow-md shadow-[#0A1F44]/20"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:border-muted-foreground/20"
                }`}
                data-ocid={`leads.filter.tab.${tab.key.toLowerCase().replace(/\s/g, "_")}`}
              >
                {tab.label}
                <span
                  className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                    activeTab === tab.key
                      ? "bg-white/15 text-white/90"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Advanced Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger
                className="w-44 h-9 rounded-xl border-border bg-card text-sm"
                data-ocid="leads.source_select"
              >
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="Website">Portal</SelectItem>
                <SelectItem value="Referral">Referral</SelectItem>
                <SelectItem value="Walk-in">Direct / Walk-in</SelectItem>
                <SelectItem value="Social Media">Social Media</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                className="w-44 h-9 rounded-xl border-border bg-card text-sm"
                data-ocid="leads.status_select"
              >
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Hot">Hot</SelectItem>
                <SelectItem value="Warm">Warm</SelectItem>
                <SelectItem value="Follow Up">Follow Up</SelectItem>
                <SelectItem value="Cold">Cold</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-muted/50"
              >
                <X className="w-3 h-3" />
                Clear filters
              </button>
            )}
          </div>
        </motion.div>

        {/* Cards Grid */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              data-ocid="leads.loading_state"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders have no stable id
                <LeadCardSkeleton key={i} />
              ))}
            </motion.div>
          ) : isError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 text-red-500"
              data-ocid="leads.error_state"
            >
              Failed to load leads. Please try again.
            </motion.div>
          ) : filteredLeads.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <EmptyState
                icon={InboxIcon}
                title="No leads found"
                description={
                  hasFilters
                    ? "Try adjusting your filters to see more results."
                    : "No leads yet — let's find your first one!"
                }
                actionLabel={hasFilters ? undefined : "Add Lead"}
                onAction={() => {}}
                data-ocid="leads.empty_state"
              />
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              <AnimatePresence>
                {filteredLeads.map((lead, idx) => (
                  <motion.div
                    key={lead.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    layout
                  >
                    <LeadCard
                      lead={lead}
                      idx={idx}
                      onSelect={() => setSelectedLead(lead)}
                      onConvert={() => convertMutation.mutate(lead.id)}
                      isConverting={convertMutation.isPending}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lead Detail Sheet */}
      <Sheet
        open={!!selectedLead}
        onOpenChange={(o) => !o && setSelectedLead(null)}
      >
        <SheetContent
          className="w-full sm:max-w-lg overflow-y-auto border-l border-border bg-card"
          data-ocid="leads.dialog"
        >
          {selectedLead && (
            <LeadDetailPanel
              lead={selectedLead}
              onConvert={() => {
                convertMutation.mutate(selectedLead.id);
                setSelectedLead(null);
              }}
              isConverting={convertMutation.isPending}
            />
          )}
        </SheetContent>
      </Sheet>
    </DashboardLayout>
  );
}

function LeadCard({
  lead,
  idx,
  onSelect,
  onConvert,
  isConverting,
}: {
  lead: Lead;
  idx: number;
  onSelect: () => void;
  onConvert: () => void;
  isConverting: boolean;
}) {
  const StatusIcon = STATUS_ICON[lead.status];
  const stripColor = STATUS_STRIP[lead.status] ?? "bg-muted-foreground";

  return (
    <button
      type="button"
      className="group relative bg-card border border-border rounded-2xl overflow-hidden cursor-pointer w-full text-left hover:shadow-xl hover:-translate-y-1 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A1F44]/20"
      onClick={onSelect}
      data-ocid={`leads.item.${idx + 1}`}
    >
      {/* Status strip */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${stripColor} transition-all duration-300 group-hover:w-1.5`}
      />

      <div className="p-5 pl-6">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${stripColor} bg-opacity-10`}
            >
              <StatusIcon
                className={`w-4 h-4 ${stripColor.replace("bg-", "text-")}`}
              />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate text-[15px] leading-tight">
                {lead.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                {lead.phone}
              </p>
            </div>
          </div>
          <StatusBadge status={lead.status} size="sm" />
        </div>

        {/* Property interest */}
        <p className="text-sm text-muted-foreground mb-3 line-clamp-1 leading-relaxed">
          {lead.propertyInterest}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <Badge
            variant="outline"
            className="text-[11px] font-medium rounded-lg px-2.5 py-0.5 border-border/60 text-muted-foreground bg-muted/30"
          >
            {lead.source}
          </Badge>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1 bg-muted/30 rounded-lg px-2.5 py-0.5">
            <Calendar className="w-3 h-3" />
            {formatDate(lead.createdAt)}
          </span>
          {lead.budget > 0 && (
            <span className="text-[11px] text-muted-foreground flex items-center gap-1 bg-muted/30 rounded-lg px-2.5 py-0.5">
              <IndianRupee className="w-3 h-3" />
              {formatBudget(lead.budget)}
            </span>
          )}
        </div>

        {/* Actions row */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-0.5">
            <ActionButton
              icon={Phone}
              label="Call"
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `tel:${lead.phone}`;
              }}
              dataOcid={`leads.call_button.${idx + 1}`}
            />
            <ActionButton
              icon={MessageCircle}
              label="WhatsApp"
              onClick={(e) => {
                e.stopPropagation();
                const msg = encodeURIComponent(
                  `Hi ${lead.name}, this is regarding your interest in ${lead.propertyInterest}.`,
                );
                window.open(
                  `https://wa.me/${lead.phone.replace(/\D/g, "")}?text=${msg}`,
                  "_blank",
                );
              }}
              dataOcid={`leads.message_button.${idx + 1}`}
            />
            {lead.email && (
              <ActionButton
                icon={Mail}
                label="Email"
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `mailto:${lead.email}`;
                }}
                dataOcid={`leads.email_button.${idx + 1}`}
              />
            )}
            <ActionButton
              icon={StickyNote}
              label="Notes"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              dataOcid={`leads.note_button.${idx + 1}`}
            />
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-3 text-xs font-semibold rounded-lg text-[#0A1F44] hover:text-[#0A1F44] hover:bg-[#0A1F44]/5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0"
            onClick={(e) => {
              e.stopPropagation();
              onConvert();
            }}
            disabled={isConverting}
            data-ocid={`leads.convert_button.${idx + 1}`}
          >
            <UserCheck className="w-3.5 h-3.5 mr-1.5" />
            Convert
          </Button>
        </div>
      </div>
    </button>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  dataOcid,
}: {
  icon: typeof Phone;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  dataOcid: string;
}) {
  return (
    <button
      type="button"
      className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all duration-200 hover:scale-105 active:scale-95"
      onClick={onClick}
      aria-label={label}
      data-ocid={dataOcid}
      title={label}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

function LeadDetailPanel({
  lead,
  onConvert,
  isConverting,
}: {
  lead: Lead;
  onConvert: () => void;
  isConverting: boolean;
}) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "notes" | "activity" | "timeline"
  >("overview");

  const tabs = [
    { key: "overview" as const, label: "Overview" },
    { key: "notes" as const, label: "Notes" },
    { key: "activity" as const, label: "Activity" },
    { key: "timeline" as const, label: "Timeline" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Glass header */}
      <SheetHeader className="pb-0">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#142C5C] flex items-center justify-center text-white font-display font-bold text-lg">
              {lead.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <SheetTitle className="font-display font-bold text-xl text-foreground">
                {lead.name}
              </SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                {lead.phone}
              </p>
            </div>
          </div>
          <StatusBadge status={lead.status} />
        </div>
      </SheetHeader>

      {/* Tabs */}
      <div className="flex items-center gap-0 border-b border-border mt-4 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`relative px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "text-[#0A1F44] dark:text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <motion.div
                layoutId="lead-detail-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#0A1F44] to-[#C9A961]"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 space-y-4">
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Contact info cards */}
            <div className="grid grid-cols-2 gap-3">
              <ContactInfoCard
                icon={Phone}
                label="Phone"
                value={lead.phone}
                href={`tel:${lead.phone}`}
              />
              {lead.email && (
                <ContactInfoCard
                  icon={Mail}
                  label="Email"
                  value={lead.email}
                  href={`mailto:${lead.email}`}
                />
              )}
              <ContactInfoCard
                icon={MapPin}
                label="Location"
                value={lead.location}
              />
              <ContactInfoCard
                icon={IndianRupee}
                label="Budget"
                value={formatBudget(lead.budget)}
              />
            </div>

            {/* Property interest */}
            <div className="bg-muted/30 rounded-2xl p-4 border border-border/50">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Property Interest
              </p>
              <p className="text-sm text-foreground font-medium">
                {lead.propertyInterest}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant="outline" className="text-xs rounded-lg">
                  {lead.propertyType}
                </Badge>
                <Badge variant="outline" className="text-xs rounded-lg">
                  {lead.source}
                </Badge>
              </div>
            </div>

            {/* Schedule follow-up CTA */}
            <Button className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 transition-all duration-300 hover:-translate-y-0.5">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Follow-up
            </Button>
          </motion.div>
        )}

        {activeTab === "notes" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {lead.notes ? (
              <div className="bg-muted/30 rounded-2xl p-4 border border-border/50">
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                  {lead.notes}
                </p>
              </div>
            ) : (
              <EmptyState
                icon={StickyNote}
                title="No notes yet"
                description="Add notes to keep track of your conversations with this lead."
                variant="compact"
              />
            )}
          </motion.div>
        )}

        {activeTab === "activity" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3"
          >
            <ActivityItem
              icon={UserCheck}
              text={`Lead created by ${lead.assignedTo || "You"}`}
              time={formatDate(lead.createdAt)}
            />
            <ActivityItem
              icon={Phone}
              text="Last contact attempt"
              time={formatDate(lead.lastContact)}
            />
            <ActivityItem
              icon={MapPin}
              text={`Interested in ${lead.location}`}
              time={formatDate(lead.createdAt)}
            />
          </motion.div>
        )}

        {activeTab === "timeline" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-0"
          >
            <TimelineItem
              date={formatDate(lead.createdAt)}
              title="Lead Created"
              description={`Source: ${lead.source}`}
            />
            <TimelineItem
              date={formatDate(lead.lastContact)}
              title="Last Contact"
              description="Phone call attempt"
            />
            <TimelineItem
              date="Today"
              title="Viewed Details"
              description="You opened this lead"
              isLast
            />
          </motion.div>
        )}
      </div>

      {/* Footer actions */}
      <div className="pt-4 mt-4 border-t border-border space-y-2">
        <Button
          className="w-full h-11 rounded-xl bg-gradient-to-r from-[#C9A961] to-[#D4B978] hover:from-[#D4B978] hover:to-[#E0C88A] text-[#0A1F44] font-semibold shadow-lg shadow-[#C9A961]/25 hover:shadow-xl hover:shadow-[#C9A961]/30 transition-all duration-300 hover:-translate-y-0.5"
          onClick={onConvert}
          disabled={isConverting}
          data-ocid="leads.sheet_convert_button"
        >
          <UserCheck className="w-4 h-4 mr-2" />
          {isConverting ? "Converting..." : "Convert to Deal"}
        </Button>
        <div className="text-[11px] text-muted-foreground text-center">
          Created {formatDate(lead.createdAt)} · Last contact{" "}
          {formatDate(lead.lastContact)}
        </div>
      </div>
    </div>
  );
}

function ContactInfoCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="bg-muted/30 rounded-xl p-3 border border-border/50 hover:bg-muted/50 transition-colors group">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
          {label}
        </span>
      </div>
      <p className="text-sm text-foreground font-medium truncate">{value}</p>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block" onClick={(e) => e.stopPropagation()}>
        {content}
      </a>
    );
  }

  return content;
}

function ActivityItem({
  icon: Icon,
  text,
  time,
}: {
  icon: typeof Phone;
  text: string;
  time: string;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/30 transition-colors">
      <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-foreground">{text}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{time}</p>
      </div>
    </div>
  );
}

function TimelineItem({
  date,
  title,
  description,

  isLast,
}: {
  date: string;
  title: string;
  description: string;

  isLast?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-[#C9A961] ring-4 ring-[#C9A961]/20" />
        {!isLast && <div className="w-px flex-1 bg-border mt-1" />}
      </div>
      <div className={`pb-5 ${isLast ? "" : ""}`}>
        <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
          {date}
        </p>
        <p className="text-sm font-semibold text-foreground mt-0.5">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
    </div>
  );
}

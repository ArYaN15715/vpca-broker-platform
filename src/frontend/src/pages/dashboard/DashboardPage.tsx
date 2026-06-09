import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  SkeletonCard,
  SkeletonKPI,
  SkeletonTable,
} from "@/components/shared/SkeletonCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { getAvatarColor, getInitials, maskPhone, timeAgo } from "@/lib/utils";
import {
  getActivityFeed,
  getBuyerRequirements,
  getDashboardKPIs,
  getHotLeads,
  getTopProperties,
  getUpcomingVisits,
} from "@/services/api";
import type {
  ActivityFeedItem,
  BuyerRequirement,
  DashboardKPIs,
  KPI,
  Lead,
  Property,
  Visit,
} from "@/types";
import { useQuery } from "@tanstack/react-query";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Flame,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sun,
  TrendingDown,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

// ─── KPI Card ────────────────────────────────────────────────────────────────

const KPI_GRADIENTS: Record<string, string> = {
  "#00875A":
    "from-emerald-50/80 to-emerald-100/40 dark:from-emerald-950/20 dark:to-emerald-900/10",
  "#0A1F44":
    "from-[#0A1F44]/5 to-[#0A1F44]/10 dark:from-[#0A1F44]/30 dark:to-[#142C5C]/20",
  "#C9A961":
    "from-[#C9A961]/8 to-[#C9A961]/15 dark:from-[#C9A961]/15 dark:to-[#C9A961]/5",
  "#7C3AED":
    "from-purple-50/80 to-purple-100/40 dark:from-purple-950/20 dark:to-purple-900/10",
};

const KPI_ACCENT_DOT: Record<string, string> = {
  "#00875A": "bg-emerald-500",
  "#0A1F44": "bg-[#0A1F44]",
  "#C9A961": "bg-[#C9A961]",
  "#7C3AED": "bg-purple-500",
};

function KpiCard({ kpi, index }: { kpi: KPI; index: number }) {
  const [hovered, setHovered] = useState(false);
  const gradientClass =
    KPI_GRADIENTS[kpi.accentColor] ?? "from-muted/50 to-muted/30";
  const dotClass = KPI_ACCENT_DOT[kpi.accentColor] ?? "bg-muted-foreground";

  return (
    <motion.div
      className="relative bg-card rounded-2xl p-6 border border-border/60 overflow-hidden cursor-pointer group"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{
        y: -4,
        boxShadow: "0 10px 40px -10px rgba(10,31,68,0.15)",
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      data-ocid={`kpi.${kpi.id}.card`}
    >
      {/* Subtle gradient background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradientClass} opacity-60`}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-3">
        {/* Header: label + dot */}
        <div className="flex items-center justify-between">
          <p className="uppercase text-[11px] tracking-[0.12em] text-muted-foreground font-semibold">
            {kpi.label}
          </p>
          <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        </div>

        {/* Large number */}
        <p className="font-mono text-[42px] font-bold text-foreground leading-none tracking-tight">
          {kpi.prefix}
          {kpi.value}
          {kpi.suffix}
        </p>

        {/* Trend */}
        <div className="flex items-center gap-1.5">
          <div
            className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[11px] font-semibold ${
              kpi.trendDirection === "up"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
            }`}
          >
            {kpi.trendDirection === "up" ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {Math.abs(kpi.trend)}%
          </div>
          <span className="text-[11px] text-muted-foreground">
            vs last week
          </span>
        </div>

        {/* Sparkline */}
        <div className="mt-1 h-[44px]">
          <ResponsiveContainer width="100%" height={44}>
            <LineChart data={kpi.sparkline}>
              <defs>
                <linearGradient
                  id={`sparkline-${kpi.id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={kpi.accentColor}
                    stopOpacity={0.15}
                  />
                  <stop
                    offset="100%"
                    stopColor={kpi.accentColor}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Line
                type="monotone"
                dataKey="value"
                stroke={kpi.accentColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={hovered}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Hot Leads Table ─────────────────────────────────────────────────────────

const columnHelper = createColumnHelper<Lead>();

const FILTER_OPTIONS = ["All", "Hot", "Warm", "Follow Up"] as const;
type FilterOption = (typeof FILTER_OPTIONS)[number];

function HotLeadsTable({ leads }: { leads: Lead[] }) {
  const [filter, setFilter] = useState<FilterOption>("All");

  const filtered =
    filter === "All" ? leads : leads.filter((l) => l.status === filter);

  const columns = [
    columnHelper.accessor("name", {
      header: "Name",
      cell: (info) => {
        const name = info.getValue();
        const status = info.row.original.status;
        const colorMap: Record<string, string> = {
          Hot: "bg-red-500",
          Warm: "bg-amber-500",
          "Follow Up": "bg-indigo-500",
          Cold: "bg-blue-400",
          Closed: "bg-gray-400",
        };
        return (
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ring-2 ring-white dark:ring-gray-800 shadow-sm ${colorMap[status] ?? "bg-gray-400"}`}
            >
              {getInitials(name)}
            </div>
            <span className="font-semibold text-sm text-foreground truncate max-w-[140px]">
              {name}
            </span>
          </div>
        );
      },
    }),
    columnHelper.accessor("propertyInterest", {
      header: "Property Interest",
      cell: (info) => (
        <span className="text-sm text-muted-foreground truncate block max-w-[140px]">
          {info.getValue()}
        </span>
      ),
    }),
    columnHelper.accessor("phone", {
      header: "Phone",
      cell: (info) => (
        <span className="font-mono text-sm text-muted-foreground">
          {maskPhone(info.getValue())}
        </span>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => {
        const s = info.getValue();
        if (s === "Closed")
          return (
            <span className="px-2.5 py-1 text-[11px] rounded-full bg-muted text-muted-foreground font-medium border border-border">
              {s}
            </span>
          );
        return (
          <StatusBadge
            status={s as "Hot" | "Warm" | "Cold" | "Follow Up"}
            size="sm"
          />
        );
      },
    }),
    columnHelper.accessor("lastContact", {
      header: "Last Contact",
      cell: (info) => (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          {timeAgo(info.getValue())}
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: (info) => {
        const lead = info.row.original;
        return (
          <div className="flex items-center gap-0.5">
            <a
              href={`tel:${lead.phone}`}
              className="p-2 rounded-lg hover:bg-[#0A1F44]/5 dark:hover:bg-white/5 transition-all text-muted-foreground hover:text-foreground"
              aria-label="Call"
              data-ocid={`leads.call_button.${info.row.index + 1}`}
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-[#0A1F44]/5 dark:hover:bg-white/5 transition-all text-muted-foreground hover:text-foreground"
              aria-label="Message"
              data-ocid={`leads.message_button.${info.row.index + 1}`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
            {lead.email && (
              <a
                href={`mailto:${lead.email}`}
                className="p-2 rounded-lg hover:bg-[#0A1F44]/5 dark:hover:bg-white/5 transition-all text-muted-foreground hover:text-foreground"
                aria-label="Email"
                data-ocid={`leads.email_button.${info.row.index + 1}`}
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              className="ml-1 px-2.5 py-1.5 text-[11px] rounded-lg border border-border hover:bg-muted/80 hover:border-[#0A1F44]/20 transition-all text-muted-foreground font-medium"
              data-ocid={`leads.close_button.${info.row.index + 1}`}
            >
              Close
            </button>
          </div>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <motion.div
      className="bg-card rounded-2xl border border-border/60 overflow-hidden"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      data-ocid="hot_leads.card"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
            <Flame className="w-4 h-4 text-red-500" />
          </div>
          <h2 className="text-base font-display font-bold text-foreground tracking-tight">
            Hot Leads
          </h2>
        </div>
        <a
          href="/dashboard/leads"
          className="flex items-center gap-1 text-xs font-semibold text-[#0A1F44] dark:text-[#C9A961] hover:opacity-80 transition-opacity"
          data-ocid="hot_leads.view_all_link"
        >
          View All
          <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Filter chips */}
      <div className="px-6 py-3.5 flex gap-2 flex-wrap border-b border-border/60 bg-muted/20">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setFilter(opt)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              filter === opt
                ? "bg-[#0A1F44] text-white shadow-sm"
                : "bg-card text-muted-foreground hover:text-foreground border border-border/60 hover:border-border"
            }`}
            data-ocid={`hot_leads.filter.${opt.toLowerCase().replace(" ", "_")}`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {filtered.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="No leads found"
            description="No leads match this filter."
            variant="compact"
          />
        ) : (
          <table className="w-full min-w-[640px]">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="text-left">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-5 py-3.5 text-[11px] uppercase tracking-[0.1em] text-muted-foreground font-semibold bg-muted/30"
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className="border-t border-border/40 hover:bg-[#0A1F44]/[0.02] dark:hover:bg-white/[0.02] transition-colors duration-150 group"
                  data-ocid={`hot_leads.item.${idx + 1}`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-5 py-4">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}

// ─── Property Performance ────────────────────────────────────────────────────

const PROP_GRADIENTS = [
  "from-[#0A1F44] to-[#142C5C]",
  "from-[#00875A] to-[#006644]",
  "from-[#C9A961] to-[#b08a3e]",
  "from-purple-600 to-purple-800",
];

function PropertyPerformanceSection({
  properties,
}: { properties: Property[] }) {
  return (
    <motion.div
      data-ocid="property_performance.section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-display font-bold text-foreground tracking-tight">
          Property Performance
        </h2>
        <a
          href="/dashboard/properties"
          className="flex items-center gap-1 text-xs font-semibold text-[#0A1F44] dark:text-[#C9A961] hover:opacity-80 transition-opacity"
        >
          All Properties
          <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {properties.map((prop, idx) => (
          <motion.div
            key={prop.id}
            className="group bg-card rounded-2xl border border-border/60 overflow-hidden cursor-pointer"
            style={{
              boxShadow:
                "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
            }}
            whileHover={{
              y: -3,
              boxShadow: "0 10px 40px -10px rgba(10,31,68,0.15)",
            }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            data-ocid={`property_performance.item.${idx + 1}`}
          >
            {/* Thumbnail with overlay */}
            <div className="relative aspect-video w-full overflow-hidden">
              <div
                className={`absolute inset-0 bg-gradient-to-br ${PROP_GRADIENTS[idx % PROP_GRADIENTS.length]} transition-transform duration-500 group-hover:scale-110`}
              />
              {/* Hover overlay with Promote button */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-end justify-center pb-3">
                <motion.button
                  type="button"
                  className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-xl text-xs font-semibold text-[#0A1F44] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 shadow-lg"
                >
                  Promote Listing
                </motion.button>
              </div>
            </div>

            <div className="p-4">
              <p className="font-semibold text-sm text-foreground truncate">
                {prop.title}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground truncate">
                  {prop.location.area}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {prop.views}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  {prop.inquiries}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {prop.favorites}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-2 text-[11px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                Last activity {timeAgo(prop.lastActivity)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Upcoming Visits ─────────────────────────────────────────────────────────

function UpcomingVisitsSection({ visits }: { visits: Visit[] }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
  const [selectedDay, setSelectedDay] = useState(0);

  const dayVisits = visits.filter((v) => {
    const vDate = new Date(v.scheduledAt);
    const target = days[selectedDay];
    return (
      vDate.getDate() === target.getDate() &&
      vDate.getMonth() === target.getMonth()
    );
  });

  return (
    <motion.div
      data-ocid="upcoming_visits.section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-display font-bold text-foreground tracking-tight">
          Upcoming Visits
        </h2>
        <a
          href="/dashboard/visits"
          className="flex items-center gap-1 text-xs font-semibold text-[#0A1F44] dark:text-[#C9A961] hover:opacity-80 transition-opacity"
        >
          Calendar
          <Calendar className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Date selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-hide">
        {days.map((d, i) => {
          const isToday = i === 0;
          const isSelected = selectedDay === i;
          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: date strip by index
              key={i}
              type="button"
              onClick={() => setSelectedDay(i)}
              className={`flex-shrink-0 flex flex-col items-center px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 min-w-[52px] ${
                isSelected
                  ? "bg-[#C9A961] text-white shadow-sm"
                  : "bg-card text-muted-foreground hover:text-foreground border border-border/60 hover:border-border"
              }`}
              data-ocid={`visits.day_pill.${i + 1}`}
            >
              <span className="text-[10px] uppercase tracking-wider">
                {isToday
                  ? "Today"
                  : d.toLocaleDateString("en-IN", { weekday: "short" })}
              </span>
              <span className="font-bold text-sm mt-0.5">{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      {/* Visits list */}
      {dayVisits.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
            <Calendar className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            No visits scheduled
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            Select another day or schedule one
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {dayVisits.map((visit, idx) => (
            <motion.div
              key={visit.id}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-card border border-border/40 hover:border-border hover:shadow-sm transition-all duration-200"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              data-ocid={`visits.item.${idx + 1}`}
            >
              <span className="font-mono text-[11px] px-2.5 py-1.5 rounded-lg bg-[#C9A961]/10 text-[#C9A961] font-bold flex-shrink-0 border border-[#C9A961]/20">
                {new Date(visit.scheduledAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {visit.clientName}
                </p>
                <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  {visit.propertyName}
                </p>
              </div>
              <div className="flex gap-0.5">
                <a
                  href={`tel:${visit.clientPhone}`}
                  className="p-2 rounded-lg hover:bg-[#0A1F44]/5 dark:hover:bg-white/5 transition-all text-muted-foreground hover:text-foreground"
                  aria-label="Call"
                  data-ocid={`visits.call_button.${idx + 1}`}
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  className="p-2 rounded-lg hover:bg-[#0A1F44]/5 dark:hover:bg-white/5 transition-all text-muted-foreground hover:text-foreground"
                  aria-label="Directions"
                  data-ocid={`visits.directions_button.${idx + 1}`}
                >
                  <Compass className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Buyer Requirements ───────────────────────────────────────────────────────

function BuyerRequirementsSection({
  requirements,
}: {
  requirements: BuyerRequirement[];
}) {
  const formatBudget = (req: BuyerRequirement) => {
    const fmt = (v: number) =>
      v >= 10_000_000
        ? `₹${(v / 10_000_000).toFixed(1)}Cr`
        : `₹${(v / 100_000).toFixed(0)}L`;
    return `${fmt(req.budget.min)} – ${fmt(req.budget.max)}`;
  };

  return (
    <motion.div
      className="mt-8"
      data-ocid="buyer_requirements.section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-display font-bold text-foreground tracking-tight">
            Buyer Requirements You Can Match
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Active requirements from VPCA brokers across Vadodara
          </p>
        </div>
        <a
          href="/dashboard/requirements"
          className="flex items-center gap-1 text-xs font-semibold text-[#0A1F44] dark:text-[#C9A961] hover:opacity-80 transition-opacity"
        >
          View All
          <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {requirements.slice(0, 6).map((req, idx) => (
          <motion.div
            key={req.id}
            className="group relative bg-card rounded-2xl border border-border/60 p-5 overflow-hidden cursor-pointer"
            style={{
              boxShadow:
                "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
            }}
            whileHover={{
              y: -3,
              boxShadow: "0 10px 40px -10px rgba(10,31,68,0.15)",
            }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            data-ocid={`buyer_requirements.item.${idx + 1}`}
          >
            {/* Gradient border on hover */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#C9A961]/20 via-transparent to-[#0A1F44]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-center gap-2.5 mb-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ring-2 ring-white dark:ring-gray-800 shadow-sm ${getAvatarColor(req.buyerInitials)}`}
                >
                  {req.buyerInitials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Buyer {req.buyerInitials}
                  </p>
                  {req.isVerified && (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              {/* Budget */}
              <p className="font-mono text-2xl font-bold text-[#0A1F44] dark:text-foreground mb-3 tracking-tight">
                {formatBudget(req)}
              </p>

              {/* Chips */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {req.location.slice(0, 2).map((loc) => (
                  <span
                    key={loc}
                    className="rounded-full bg-muted/60 border border-border/50 text-[11px] px-2.5 py-1 text-foreground font-medium"
                  >
                    {loc}
                  </span>
                ))}
                <span className="rounded-full bg-muted/60 border border-border/50 text-[11px] px-2.5 py-1 text-foreground font-medium">
                  {req.propertyType}
                </span>
                <span className="rounded-full bg-muted/60 border border-border/50 text-[11px] px-2.5 py-1 text-foreground font-medium">
                  {req.bhk}
                </span>
              </div>

              {/* Notes */}
              <p className="text-sm text-muted-foreground line-clamp-1 mb-4">
                {req.notes}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-border/40">
                <span className="text-[11px] text-muted-foreground">
                  By {req.postedBy}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-8 px-3 text-[#0A1F44] dark:text-[#C9A961] hover:bg-[#0A1F44]/5 dark:hover:bg-[#C9A961]/10 font-semibold rounded-lg"
                  data-ocid={`buyer_requirements.match_button.${idx + 1}`}
                >
                  Match Property
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

const ACTIVITY_CONFIG: Record<
  string,
  { bg: string; text: string; icon: React.ReactNode }
> = {
  inquiry: {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-600 dark:text-emerald-400",
    icon: <MessageCircle className="w-3.5 h-3.5" />,
  },
  property_approved: {
    bg: "bg-[#0A1F44]/8 dark:bg-[#0A1F44]/30",
    text: "text-[#0A1F44] dark:text-[#C9A961]",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
  visit_scheduled: {
    bg: "bg-[#C9A961]/12 dark:bg-[#C9A961]/20",
    text: "text-[#C9A961]",
    icon: <MapPin className="w-3.5 h-3.5" />,
  },
  requirement_posted: {
    bg: "bg-purple-50 dark:bg-purple-950/30",
    text: "text-purple-600 dark:text-purple-400",
    icon: <Eye className="w-3.5 h-3.5" />,
  },
  deal_updated: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-600 dark:text-blue-400",
    icon: <TrendingUp className="w-3.5 h-3.5" />,
  },
  lead_added: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-500 dark:text-red-400",
    icon: <UserPlus className="w-3.5 h-3.5" />,
  },
  client_added: {
    bg: "bg-cyan-50 dark:bg-cyan-950/30",
    text: "text-cyan-600 dark:text-cyan-400",
    icon: <UserPlus className="w-3.5 h-3.5" />,
  },
  message_received: {
    bg: "bg-indigo-50 dark:bg-indigo-950/30",
    text: "text-indigo-600 dark:text-indigo-400",
    icon: <Mail className="w-3.5 h-3.5" />,
  },
};

function ActivityFeedSection({
  items,
  onLoadMore,
}: { items: ActivityFeedItem[]; onLoadMore: () => void }) {
  return (
    <motion.div
      className="mt-8 bg-card rounded-2xl border border-border/60 overflow-hidden"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
      data-ocid="activity_feed.section"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
        <h2 className="text-base font-display font-bold text-foreground tracking-tight">
          Recent Activity
        </h2>
        <span className="text-[11px] text-muted-foreground font-medium px-2.5 py-1 rounded-full bg-muted/50">
          {items.length} updates
        </span>
      </div>

      <div className="p-6">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[18px] top-2 bottom-2 w-px bg-border/60" />

          <div className="space-y-5">
            {items.map((item, idx) => {
              const config = ACTIVITY_CONFIG[item.type] ?? {
                bg: "bg-muted",
                text: "text-muted-foreground",
                icon: <MessageCircle className="w-3.5 h-3.5" />,
              };
              return (
                <motion.div
                  key={item.id}
                  className="flex gap-4 relative"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + idx * 0.05 }}
                  data-ocid={`activity_feed.item.${idx + 1}`}
                >
                  <div
                    className={`relative z-10 flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${config.bg} ${config.text} ring-2 ring-white dark:ring-gray-800`}
                  >
                    {config.icon}
                  </div>
                  <div className="flex-1 min-w-0 pt-1">
                    <p className="text-sm text-foreground leading-relaxed">
                      {item.description
                        .split(item.entityName)
                        .map((part, i, arr) =>
                          i < arr.length - 1 ? (
                            // biome-ignore lint/suspicious/noArrayIndexKey: split fragment positional
                            <span key={i}>
                              {part}
                              <strong className="font-semibold text-foreground">
                                {item.entityName}
                              </strong>
                            </span>
                          ) : (
                            // biome-ignore lint/suspicious/noArrayIndexKey: split fragment positional
                            <span key={i}>{part}</span>
                          ),
                        )}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {timeAgo(item.timestamp)}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Load more */}
        <div className="mt-6 pt-4 border-t border-border/40 text-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onLoadMore}
            className="text-xs text-muted-foreground hover:text-foreground font-medium"
            data-ocid="activity_feed.load_more_button"
          >
            Load More Activity
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function DashboardPage() {
  const [activityPage, setActivityPage] = useState(1);

  const { data: kpis, isLoading: kpisLoading } = useQuery<DashboardKPIs>({
    queryKey: ["dashboard-kpis"],
    // 🔌 BACKEND HOOK: getDashboardKPIs
    queryFn: getDashboardKPIs,
  });

  const { data: leads = [], isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["hot-leads"],
    // 🔌 BACKEND HOOK: getHotLeads
    queryFn: getHotLeads,
  });

  const { data: properties = [], isLoading: propertiesLoading } = useQuery<
    Property[]
  >({
    queryKey: ["top-properties"],
    // 🔌 BACKEND HOOK: getTopProperties
    queryFn: getTopProperties,
  });

  const { data: visits = [], isLoading: visitsLoading } = useQuery<Visit[]>({
    queryKey: ["upcoming-visits"],
    // 🔌 BACKEND HOOK: getUpcomingVisits
    queryFn: getUpcomingVisits,
  });

  const { data: requirements = [], isLoading: reqLoading } = useQuery<
    BuyerRequirement[]
  >({
    queryKey: ["buyer-requirements"],
    // 🔌 BACKEND HOOK: getBuyerRequirements
    queryFn: getBuyerRequirements,
  });

  const { data: activityItems = [] } = useQuery<ActivityFeedItem[]>({
    queryKey: ["activity-feed", activityPage],
    // 🔌 BACKEND HOOK: getActivityFeed
    queryFn: () => getActivityFeed(activityPage),
  });

  const [allActivity, _setAllActivity] = useState<ActivityFeedItem[]>([]);

  // Merge new page results
  const handleLoadMore = () => {
    setActivityPage((p) => p + 1);
  };

  // Update allActivity when activityItems changes
  const mergedActivity =
    activityPage === 1
      ? activityItems
      : [
          ...allActivity,
          ...activityItems.filter(
            (i) => !allActivity.find((a) => a.id === i.id),
          ),
        ];

  const today = new Date();
  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 17
        ? "Good afternoon"
        : "Good evening";
  const dateStr = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const kpiList = kpis
    ? [
        kpis.newLeads,
        kpis.activeListings,
        kpis.siteVisitsToday,
        kpis.dealsInProgress,
        kpis.revenuePotential,
      ]
    : [];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        data-ocid="dashboard.page"
      >
        {/* Greeting Strip */}
        <motion.div
          className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
          data-ocid="dashboard.greeting_strip"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">
              {greeting},{" "}
              <span className="text-[#0A1F44] dark:text-[#C9A961]">
                Rajesh Mehta
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 font-medium">
              Here's what's happening with your business today — {dateStr}
            </p>
          </div>
          {/* Weather widget */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-card border border-border/60 shadow-sm">
            <Sun className="w-5 h-5 text-[#C9A961]" />
            <div>
              <p className="text-xs text-muted-foreground">Vadodara</p>
              <p className="text-sm font-semibold text-foreground">
                32°C Sunny
              </p>
            </div>
          </div>
        </motion.div>

        {/* KPI Cards */}
        {kpisLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
            data-ocid="kpis.loading_state"
          >
            {Array.from({ length: 5 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton by position
              <SkeletonKPI key={i} />
            ))}
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
            data-ocid="kpis.section"
          >
            {kpiList.map((kpi, idx) => (
              <KpiCard key={kpi.id} kpi={kpi} index={idx} />
            ))}
          </div>
        )}

        {/* Hot Leads Table */}
        <div className="mt-8">
          {leadsLoading ? (
            <div
              className="bg-card rounded-2xl border border-border p-5"
              data-ocid="hot_leads.loading_state"
            >
              <SkeletonTable rows={5} />
            </div>
          ) : (
            <HotLeadsTable leads={leads} />
          )}
        </div>

        {/* Two-column split */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            {propertiesLoading ? (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                data-ocid="properties.loading_state"
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton by position
                  <SkeletonCard key={i} showImage lines={2} />
                ))}
              </div>
            ) : (
              <PropertyPerformanceSection properties={properties} />
            )}
          </div>
          <div className="lg:col-span-2">
            {visitsLoading ? (
              <div data-ocid="visits.loading_state">
                <SkeletonTable rows={4} />
              </div>
            ) : (
              <UpcomingVisitsSection visits={visits} />
            )}
          </div>
        </div>

        {/* Buyer Requirements */}
        {reqLoading ? (
          <div
            className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            data-ocid="buyer_requirements.loading_state"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton by position
              <SkeletonCard key={i} showAvatar lines={3} />
            ))}
          </div>
        ) : (
          <BuyerRequirementsSection requirements={requirements} />
        )}

        {/* Activity Feed */}
        <ActivityFeedSection
          items={mergedActivity.length > 0 ? mergedActivity : activityItems}
          onLoadMore={handleLoadMore}
        />
      </motion.div>
    </DashboardLayout>
  );
}

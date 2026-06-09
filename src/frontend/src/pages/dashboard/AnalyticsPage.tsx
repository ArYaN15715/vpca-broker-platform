import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getAnalytics } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Building2,
  Download,
  FileText,
  IndianRupee,
  Info,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DATE_RANGES = [
  { label: "7d", value: "7d" },
  { label: "30d", value: "30d" },
  { label: "90d", value: "90d" },
] as const;

type DateRange = (typeof DATE_RANGES)[number]["value"];

const CHART_COLORS = {
  navy: "#0A1F44",
  navyLight: "#142C5C",
  gold: "#C9A961",
  goldLight: "#D4B978",
  emerald: "#00875A",
  emeraldLight: "#00A36C",
  purple: "#7C3AED",
  red: "#DC2626",
  orange: "#F59E0B",
  blue: "#3B82F6",
  grid: "rgba(226, 232, 240, 0.5)",
  gridDark: "rgba(255, 255, 255, 0.06)",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  },
};

function KpiCard({
  label,
  value,
  delta,
  icon: Icon,
  prefix = "",
  suffix = "",
  accent = CHART_COLORS.navy,
  index = 0,
}: {
  label: string;
  value: number | string;
  delta: number;
  icon: React.ElementType;
  prefix?: string;
  suffix?: string;
  accent?: string;
  index?: number;
}) {
  const up = delta >= 0;
  return (
    <motion.div
      variants={itemVariants}
      className={cn(
        "group relative bg-card border border-border rounded-2xl p-5 flex flex-col gap-3",
        "transition-all duration-400 ease-out",
        "hover:shadow-elevated hover:-translate-y-1 hover:border-border/60",
      )}
      data-ocid={`analytics.kpi.${label.toLowerCase().replace(/\s/g, "_")}`}
      style={{ transitionDelay: `${index * 50}ms` }}
    >
      {/* Subtle gradient overlay */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${accent}08 0%, transparent 60%)`,
        }}
      />

      <div className="flex items-center justify-between relative z-10">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.08em]">
          {label}
        </span>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: `${accent}12` }}
        >
          <Icon className="w-4 h-4" style={{ color: accent }} />
        </div>
      </div>

      <div className="relative z-10">
        <div className="font-mono font-bold text-[32px] leading-none text-foreground tracking-tight">
          {prefix}
          {value}
          {suffix}
        </div>
      </div>

      <div
        className={cn(
          "flex items-center gap-1.5 text-xs font-semibold relative z-10",
          up ? "text-emerald-600" : "text-red-500",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-0.5 px-1.5 py-0.5 rounded-md",
            up ? "bg-emerald-50" : "bg-red-50",
          )}
        >
          {up ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          <span>
            {up ? "+" : ""}
            {delta}%
          </span>
        </div>
        <span className="text-muted-foreground font-medium">
          vs last period
        </span>
      </div>
    </motion.div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  className,
  delay = 0,
  action,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      variants={itemVariants}
      className={cn(
        "bg-card border border-border rounded-2xl overflow-hidden",
        "transition-all duration-400 ease-out",
        "hover:shadow-card hover:border-border/70",
        className,
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="px-5 pt-5 pb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-sm text-foreground">
              {title}
            </h3>
            <Info className="w-3.5 h-3.5 text-muted-foreground/50 cursor-help" />
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className="px-2 pb-4">{children}</div>
    </motion.div>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
  valuePrefix = "",
  valueSuffix = "",
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border/50 bg-card/95 backdrop-blur-xl shadow-elevated px-4 py-3 min-w-[160px]">
      <p className="text-xs font-semibold text-foreground mb-2">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry, i) => (
          <div
            key={`tooltip-${entry.name}-${String(i)}`}
            className="flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs text-muted-foreground">
                {entry.name}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-foreground">
              {valuePrefix}
              {typeof entry.value === "number"
                ? entry.value >= 10000000
                  ? `${(entry.value / 10000000).toFixed(1)}Cr`
                  : entry.value >= 100000
                    ? `${(entry.value / 100000).toFixed(0)}L`
                    : entry.value.toLocaleString()
                : entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkeletonKpiCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3 skeleton-shimmer">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-20 rounded-md" />
        <Skeleton className="h-9 w-9 rounded-xl" />
      </div>
      <Skeleton className="h-8 w-28 rounded-md" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-16 rounded-md" />
        <Skeleton className="h-3 w-24 rounded-md" />
      </div>
    </div>
  );
}

function SkeletonChartCard() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden skeleton-shimmer">
      <div className="px-5 pt-5 pb-3">
        <Skeleton className="h-4 w-32 rounded-md mb-1" />
        <Skeleton className="h-3 w-48 rounded-md" />
      </div>
      <div className="px-5 pb-5">
        <Skeleton className="h-[200px] w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<DateRange>("30d");

  // 🔌 BACKEND HOOK: getAnalytics(dateRange)
  const { data, isLoading } = useQuery({
    queryKey: ["analytics", range],
    queryFn: () => getAnalytics({ from: range, to: new Date().toISOString() }),
  });

  const listings = data?.listingsOverTime ?? [];
  const topProps = data?.topProperties ?? [];
  const funnel = data?.conversionFunnel ?? [];

  const revenueData = listings.map((d) => ({
    ...d,
    projected: Math.round(d.revenue * 1.15),
  }));

  const funnelColors = [
    CHART_COLORS.emerald,
    CHART_COLORS.navy,
    CHART_COLORS.navyLight,
    CHART_COLORS.gold,
    CHART_COLORS.goldLight,
  ];

  return (
    <DashboardLayout>
      <motion.div
        className="space-y-8"
        data-ocid="analytics.page"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* ─── Page Header ───────────────────────────────────────────── */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h1 className="font-display font-bold text-[28px] leading-tight text-foreground tracking-tight">
                Analytics
              </h1>
            </div>
            <p className="text-sm text-muted-foreground font-medium">
              Track your business performance and growth metrics
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Date Range Selector */}
            <div
              className="flex items-center gap-0.5 bg-muted/60 rounded-xl p-1 border border-border/50"
              data-ocid="analytics.date_range_toggle"
            >
              {DATE_RANGES.map(({ label, value }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRange(value)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300",
                    range === value
                      ? "bg-card text-foreground shadow-sm border border-border/50"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                  data-ocid={`analytics.range_${value}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Export Buttons */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground bg-muted/60 border border-border/50 hover:bg-muted hover:text-foreground transition-all duration-200"
                data-ocid="analytics.export_pdf"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground bg-muted/60 border border-border/50 hover:bg-muted hover:text-foreground transition-all duration-200"
                data-ocid="analytics.export_csv"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>
          </div>
        </motion.div>

        {/* ─── KPI Strip ───────────────────────────────────────────────── */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            data-ocid="analytics.loading_state"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static/chart placeholder
              <SkeletonKpiCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="New Leads"
              value={data?.kpis.totalLeads ?? 0}
              delta={12}
              icon={Users}
              accent={CHART_COLORS.emerald}
              index={0}
            />
            <KpiCard
              label="Conversions"
              value={`${data?.kpis.conversionRate ?? 0}%`}
              delta={5}
              icon={Target}
              accent={CHART_COLORS.gold}
              index={1}
            />
            <KpiCard
              label="Active Listings"
              value={data?.kpis.totalListings ?? 0}
              delta={8}
              icon={Building2}
              accent={CHART_COLORS.navy}
              index={2}
            />
            <KpiCard
              label="Avg Deal Value"
              value={
                (data?.kpis.avgDealValue ?? 0) >= 10000000
                  ? `${((data?.kpis.avgDealValue ?? 0) / 10000000).toFixed(1)}Cr`
                  : `${((data?.kpis.avgDealValue ?? 0) / 100000).toFixed(0)}L`
              }
              delta={22}
              icon={IndianRupee}
              prefix="₹"
              accent={CHART_COLORS.purple}
              index={3}
            />
          </div>
        )}

        {/* ─── Charts Grid ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Listings Performance — Area Chart */}
          {isLoading ? (
            <SkeletonChartCard />
          ) : (
            <ChartCard
              title="Listings Performance"
              subtitle="Active listings over time"
              data-ocid="analytics.listings_chart"
            >
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart
                  data={listings}
                  margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="listingsGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={CHART_COLORS.navy}
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor={CHART_COLORS.navy}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={CHART_COLORS.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{
                      fontSize: 12,
                      fill: "#64748B",
                      fontFamily: "'Inter', sans-serif",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "#94A3B8",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dx={-8}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="listings"
                    stroke={CHART_COLORS.navy}
                    strokeWidth={2.5}
                    fill="url(#listingsGrad)"
                    dot={{
                      r: 4,
                      fill: CHART_COLORS.navy,
                      strokeWidth: 2,
                      stroke: "#fff",
                    }}
                    activeDot={{
                      r: 6,
                      fill: CHART_COLORS.navy,
                      strokeWidth: 3,
                      stroke: "#fff",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {/* 2. Leads Trend — Dual Line Chart */}
          {isLoading ? (
            <SkeletonChartCard />
          ) : (
            <ChartCard
              title="Leads Trend"
              subtitle="Leads vs conversions over time"
              data-ocid="analytics.leads_chart"
            >
              <ResponsiveContainer width="100%" height={240}>
                <LineChart
                  data={listings}
                  margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={CHART_COLORS.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{
                      fontSize: 12,
                      fill: "#64748B",
                      fontFamily: "'Inter', sans-serif",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "#94A3B8",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dx={-8}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{
                      fontSize: 12,
                      fontFamily: "'Inter', sans-serif",
                      paddingTop: 16,
                    }}
                    iconType="circle"
                    iconSize={8}
                  />
                  <Line
                    type="monotone"
                    dataKey="leads"
                    name="Total Leads"
                    stroke={CHART_COLORS.navy}
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: CHART_COLORS.navy,
                      strokeWidth: 2,
                      stroke: "#fff",
                    }}
                    activeDot={{
                      r: 6,
                      fill: CHART_COLORS.navy,
                      strokeWidth: 3,
                      stroke: "#fff",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="conversions"
                    name="Conversions"
                    stroke={CHART_COLORS.gold}
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{
                      r: 4,
                      fill: CHART_COLORS.gold,
                      strokeWidth: 2,
                      stroke: "#fff",
                    }}
                    activeDot={{
                      r: 6,
                      fill: CHART_COLORS.gold,
                      strokeWidth: 3,
                      stroke: "#fff",
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {/* 3. Top Properties — Horizontal Bar Chart */}
          {isLoading ? (
            <SkeletonChartCard />
          ) : (
            <ChartCard
              title="Top Properties"
              subtitle="By inquiries and views"
              data-ocid="analytics.top_properties_chart"
            >
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={topProps}
                  layout="vertical"
                  margin={{ top: 10, right: 30, bottom: 0, left: 0 }}
                  barGap={4}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={CHART_COLORS.grid}
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{
                      fontSize: 11,
                      fill: "#94A3B8",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{
                      fontSize: 12,
                      fill: "#475569",
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 500,
                    }}
                    tickLine={false}
                    axisLine={false}
                    width={110}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{
                      fontSize: 12,
                      fontFamily: "'Inter', sans-serif",
                      paddingTop: 16,
                    }}
                    iconType="circle"
                    iconSize={8}
                  />
                  <Bar
                    dataKey="inquiries"
                    name="Inquiries"
                    radius={[0, 6, 6, 0]}
                    fill={CHART_COLORS.navy}
                  />
                  <Bar
                    dataKey="views"
                    name="Views"
                    radius={[0, 6, 6, 0]}
                    fill={CHART_COLORS.gold}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {/* 4. Revenue Projection — Composed Chart */}
          {isLoading ? (
            <SkeletonChartCard />
          ) : (
            <ChartCard
              title="Revenue Projection"
              subtitle="Actual vs projected revenue"
              data-ocid="analytics.revenue_chart"
            >
              <ResponsiveContainer width="100%" height={240}>
                <ComposedChart
                  data={revenueData}
                  margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="revenueGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={CHART_COLORS.navy}
                        stopOpacity={0.9}
                      />
                      <stop
                        offset="95%"
                        stopColor={CHART_COLORS.navyLight}
                        stopOpacity={0.7}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={CHART_COLORS.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{
                      fontSize: 12,
                      fill: "#64748B",
                      fontFamily: "'Inter', sans-serif",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "#94A3B8",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dx={-8}
                    tickFormatter={(v: number) =>
                      v >= 10000000
                        ? `${(v / 10000000).toFixed(0)}Cr`
                        : `${(v / 100000).toFixed(0)}L`
                    }
                  />
                  <Tooltip content={<CustomTooltip valuePrefix="₹" />} />
                  <Legend
                    wrapperStyle={{
                      fontSize: 12,
                      fontFamily: "'Inter', sans-serif",
                      paddingTop: 16,
                    }}
                    iconType="circle"
                    iconSize={8}
                  />
                  <Bar
                    dataKey="revenue"
                    name="Actual Revenue"
                    fill="url(#revenueGrad)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="projected"
                    name="Projected"
                    stroke={CHART_COLORS.gold}
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{
                      r: 4,
                      fill: CHART_COLORS.gold,
                      strokeWidth: 2,
                      stroke: "#fff",
                    }}
                    activeDot={{
                      r: 6,
                      fill: CHART_COLORS.gold,
                      strokeWidth: 3,
                      stroke: "#fff",
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {/* 5. Conversion Funnel — Full Width */}
          {isLoading ? (
            <div className="lg:col-span-2">
              <SkeletonChartCard />
            </div>
          ) : (
            <ChartCard
              title="Conversion Funnel"
              subtitle="Lead to close pipeline"
              className="lg:col-span-2"
              data-ocid="analytics.funnel_chart"
            >
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={funnel}
                  margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
                  barSize={64}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={CHART_COLORS.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="stage"
                    tick={{
                      fontSize: 12,
                      fill: "#64748B",
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 500,
                    }}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "#94A3B8",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                    tickLine={false}
                    axisLine={false}
                    dx={-8}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]}>
                    {funnel.map((entry, i) => (
                      <Cell
                        key={`funnel-cell-${entry.stage}-${String(i)}`}
                        fill={funnelColors[i % funnelColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}

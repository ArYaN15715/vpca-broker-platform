import { AdminKPICard } from "@/components/admin/AdminKPICard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { SkeletonTable } from "@/components/admin/SkeletonTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { getAdminKPIs } from "@/services/api";
import type { AdminKPIs } from "@/types";
import { Link } from "@tanstack/react-router";
import {
  Building,
  CalendarCheck,
  ChevronRight,
  Handshake,
  Inbox,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const REGISTRATIONS = [
  {
    name: "Priya Mehta",
    email: "priya.mehta@gmail.com",
    phone: "9876543210",
    date: "Jun 8, 2026",
    status: "Pending",
    avatar: "PM",
  },
  {
    name: "Ravi Desai",
    email: "ravi.desai@brokers.in",
    phone: "9765432109",
    date: "Jun 7, 2026",
    status: "Active",
    avatar: "RD",
  },
  {
    name: "Sunita Patil",
    email: "sunita.patil@realty.in",
    phone: "9654321098",
    date: "Jun 6, 2026",
    status: "Active",
    avatar: "SP",
  },
  {
    name: "Amit Shah",
    email: "amit.shah@realtors.in",
    phone: "9543210987",
    date: "Jun 5, 2026",
    status: "Pending",
    avatar: "AS",
  },
  {
    name: "Neha Gupta",
    email: "neha.gupta@property.in",
    phone: "9432109876",
    date: "Jun 4, 2026",
    status: "Active",
    avatar: "NG",
  },
];

const PENDING_BROKERS = [
  { name: "Vikram Patel", email: "vikram.patel@email.com", avatar: "VP" },
  { name: "Ananya Reddy", email: "ananya.reddy@email.com", avatar: "AR" },
  { name: "Karan Malhotra", email: "karan.m@email.com", avatar: "KM" },
];

export default function AdminPage() {
  const [kpis, setKpis] = useState<AdminKPIs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/admin/kpis
    getAdminKPIs().then((data) => {
      setKpis(data);
      setLoading(false);
    });
  }, []);

  return (
    <AdminLayout>
      <div
        className="space-y-8 max-w-[1440px] mx-auto"
        data-ocid="admin.dashboard_page"
      >
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-start justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
                Admin Dashboard
              </h1>
              <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-[#0A1F44] text-[#C9A961]">
                Admin
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Platform overview and management
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Last updated
            </p>
            <p className="text-sm font-medium text-foreground">
              {new Date().toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </motion.div>

        {/* KPI Cards */}
        {loading || !kpis ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`admin-kpi-skel-${String(i)}`}
                className="bg-card border border-border rounded-2xl p-5 h-28 skeleton-shimmer"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <AdminKPICard
              label="Total Brokers"
              value={kpis.totalBrokers}
              icon={Users}
              trend={8}
              accentColor="#0A1F44"
              gradient="linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)"
              index={0}
            />
            <AdminKPICard
              label="Total Listings"
              value={kpis.totalListings}
              icon={Building}
              trend={12}
              accentColor="#00875A"
              gradient="linear-gradient(135deg, #00875A 0%, #00A36C 100%)"
              index={1}
            />
            <AdminKPICard
              label="Total Leads"
              value={kpis.totalLeads}
              icon={Inbox}
              trend={15}
              accentColor="#C9A961"
              gradient="linear-gradient(135deg, #C9A961 0%, #D4B978 100%)"
              index={2}
            />
            <AdminKPICard
              label="Total Visits"
              value={kpis.totalVisits}
              icon={CalendarCheck}
              trend={-3}
              accentColor="#7C3AED"
              gradient="linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%)"
              index={3}
            />
            <AdminKPICard
              label="Active Deals"
              value={kpis.activeDeals}
              icon={Handshake}
              trend={22}
              accentColor="#0A1F44"
              gradient="linear-gradient(135deg, #0A1F44 0%, #00875A 100%)"
              index={4}
            />
          </div>
        )}

        {/* Growth Charts Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Member Growth */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold text-foreground">
                  Member Growth
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  New broker registrations over time
                </p>
              </div>
              <div className="flex items-center gap-1 text-emerald-500">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-medium">+29%</span>
              </div>
            </div>
            <div className="h-48 flex items-end gap-2">
              {kpis?.memberGrowth.map((m, i) => (
                <div
                  key={m.month}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(m.count / 140) * 100}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.4 + i * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-[#0A1F44] to-[#142C5C] opacity-80 hover:opacity-100 transition-opacity"
                  />
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {m.month}
                  </span>
                </div>
              )) || (
                <div className="w-full h-full skeleton-shimmer rounded-xl" />
              )}
            </div>
          </div>

          {/* Listing Volume */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold text-foreground">
                  Listing Volume
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Properties added per month
                </p>
              </div>
              <div className="flex items-center gap-1 text-emerald-500">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-medium">+18%</span>
              </div>
            </div>
            <div className="h-48 flex items-end gap-2">
              {[65, 72, 68, 85, 92, 88, 105].map((val, i) => (
                <div
                  key={`growth-bar-${String(i)}`}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(val / 120) * 100}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.4 + i * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-[#00875A] to-[#00A36C] opacity-80 hover:opacity-100 transition-opacity"
                  />
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Activity */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold text-foreground">
                  Platform Activity
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Daily active users & interactions
                </p>
              </div>
              <div className="flex items-center gap-1 text-emerald-500">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-medium">+42%</span>
              </div>
            </div>
            <div className="h-48 flex items-end gap-1">
              {[45, 52, 48, 61, 58, 72, 68, 75, 82, 78, 85, 92].map(
                (val, i) => (
                  <div
                    key={`activity-bar-${String(i)}`}
                    className="flex-1 flex flex-col items-center gap-2"
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(val / 100) * 100}%` }}
                      transition={{
                        duration: 0.8,
                        delay: 0.4 + i * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="w-full rounded-t-sm bg-gradient-to-t from-[#C9A961] to-[#D4B978] opacity-70 hover:opacity-100 transition-opacity"
                    />
                  </div>
                ),
              )}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-muted-foreground">Week 1</span>
              <span className="text-[10px] text-muted-foreground">Week 4</span>
            </div>
          </div>
        </motion.div>

        {/* Two Column: Recent Registrations + Pending Approvals */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent Registrations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="xl:col-span-2 bg-card border border-border rounded-2xl overflow-hidden shadow-card"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-foreground">
                  Recent Registrations
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Latest broker sign-ups and approvals
                </p>
              </div>
              <Link
                to="/admin/brokers"
                className="flex items-center gap-1 text-sm font-medium text-[#0A1F44] hover:text-[#C9A961] transition-colors"
                data-ocid="admin.view_all_brokers_link"
              >
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="p-6">
                <SkeletonTable rows={5} columns={5} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      {["Broker", "Email", "Phone", "Date", "Status"].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {REGISTRATIONS.map((row, i) => (
                      <motion.tr
                        key={row.email}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.5 + i * 0.05 }}
                        className="hover:bg-muted/20 transition-colors duration-200 group"
                        data-ocid={`admin.registration.${i + 1}`}
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {row.avatar}
                            </div>
                            <span className="font-medium text-foreground">
                              {row.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {row.email}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground font-mono text-xs">
                          {row.phone}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground text-xs">
                          {row.date}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={row.status} />
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

          {/* Pending Approvals Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="bg-card border border-border rounded-2xl overflow-hidden shadow-card"
          >
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-foreground">
                    Pending Approvals
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Brokers awaiting verification
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9A961]/20 to-[#C9A961]/5 flex items-center justify-center">
                  <span className="text-lg font-bold font-mono text-[#C9A961]">
                    {kpis?.pendingApprovals ?? 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-3">
              {PENDING_BROKERS.map((broker, i) => (
                <motion.div
                  key={broker.email}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors duration-200"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {broker.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {broker.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {broker.email}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="h-8 text-xs bg-gradient-to-r from-[#C9A961] to-[#D4B978] text-[#0A1F44] font-semibold hover:opacity-90 transition-opacity flex-shrink-0"
                    data-ocid={`admin.approval_review_button.${i + 1}`}
                  >
                    Review
                  </Button>
                </motion.div>
              ))}

              <Link
                to="/admin/brokers"
                className="flex items-center justify-center gap-1 pt-2 text-xs font-medium text-[#0A1F44] hover:text-[#C9A961] transition-colors"
              >
                View all pending <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}

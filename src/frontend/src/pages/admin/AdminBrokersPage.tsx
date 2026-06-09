import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getBrokers } from "@/services/api";
import type { Broker, BrokerStatus } from "@/types";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Building,
  CalendarCheck,
  Eye,
  Handshake,
  Inbox,
  LayoutDashboard,
  LogOut,
  Search,
  ToggleLeft,
  ToggleRight,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Broker Management", href: "/admin/brokers", icon: Users },
];

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div
      className="flex h-screen bg-background overflow-hidden"
      data-ocid="admin.layout"
    >
      <aside className="w-60 flex-shrink-0 bg-[#06152E] text-white flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#C9A961] flex items-center justify-center text-white font-bold text-sm">
              V
            </div>
            <div>
              <span className="font-display font-bold text-sm">VPCA</span>
              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-red-500 rounded text-white font-bold">
                ADMIN
              </span>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === href
                  ? "bg-white/10 text-white border-l-4 border-[#C9A961]"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
              data-ocid={`admin.nav.${label.toLowerCase().replace(/ /g, "_")}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            className="flex items-center gap-2 text-sm text-white/60 hover:text-white"
            data-ocid="admin.logout_button"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 border-b border-border bg-card flex items-center px-6">
          <span className="text-sm text-muted-foreground">Admin Panel</span>
        </header>
        <main
          className="flex-1 overflow-y-auto bg-background p-6"
          data-ocid="admin.main_content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminBrokersPage() {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [localStatuses, setLocalStatuses] = useState<
    Record<string, BrokerStatus>
  >({});

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/admin/brokers
    getBrokers().then((data) => {
      setBrokers(data);
      setLoading(false);
    });
  }, []);

  const getStatus = (b: Broker): BrokerStatus =>
    localStatuses[b.id] ?? b.status;

  function toggleStatus(broker: Broker) {
    const current = getStatus(broker);
    const next: BrokerStatus = current === "Active" ? "Suspended" : "Active";
    setLocalStatuses((prev) => ({ ...prev, [broker.id]: next }));
    toast.success(`${broker.name} marked as ${next}`);
  }

  const filtered = brokers.filter((b) => {
    const s = getStatus(b);
    const matchStatus = statusFilter === "All" || s === statusFilter;
    const matchSearch =
      !search ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <AdminLayout>
      <div className="space-y-4" data-ocid="admin.brokers_page">
        <h1 className="text-2xl font-display font-bold text-foreground">
          Broker Management
        </h1>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
              data-ocid="admin.brokers_search_input"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              className="w-36 h-9"
              data-ocid="admin.brokers_status_filter"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["All", "Active", "Suspended", "Pending"].map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div
            className="h-40 flex items-center justify-center text-muted-foreground"
            data-ocid="admin.brokers.loading_state"
          >
            Loading…
          </div>
        ) : (
          <div
            className="bg-card border border-border rounded-2xl overflow-hidden"
            data-ocid="admin.brokers_table"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    {[
                      "Broker",
                      "Email",
                      "Phone",
                      "Member Since",
                      "Status",
                      "Listings",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((broker, i) => {
                    const status = getStatus(broker);
                    return (
                      <tr
                        key={broker.id}
                        className="hover:bg-muted/30"
                        data-ocid={`admin.broker.${i + 1}`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#0A1F44] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {broker.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </div>
                            <span className="font-medium text-foreground">
                              {broker.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {broker.email}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {broker.phone}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(broker.memberSince).toLocaleDateString(
                            "en-IN",
                            { month: "short", year: "numeric" },
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              status === "Active"
                                ? "bg-emerald-100 text-emerald-700"
                                : status === "Suspended"
                                  ? "bg-red-100 text-red-600"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-foreground">
                          {broker.listingsCount}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1"
                              onClick={() =>
                                toast.info(`Viewing ${broker.name}`)
                              }
                              data-ocid={`admin.broker_view_button.${i + 1}`}
                            >
                              <Eye className="w-3 h-3" /> View
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className={`h-7 text-xs gap-1 ${status === "Active" ? "border-red-200 text-red-600 hover:bg-red-50" : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"}`}
                              onClick={() => toggleStatus(broker)}
                              data-ocid={`admin.broker_toggle_button.${i + 1}`}
                            >
                              {status === "Active" ? (
                                <>
                                  <ToggleRight className="w-3 h-3" /> Suspend
                                </>
                              ) : (
                                <>
                                  <ToggleLeft className="w-3 h-3" /> Activate
                                </>
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div
                className="py-12 text-center text-muted-foreground text-sm"
                data-ocid="admin.brokers_empty_state"
              >
                No brokers found.
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

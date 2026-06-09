import { Link, useLocation } from "@tanstack/react-router";
import {
  Building,
  CalendarCheck,
  ChevronRight,
  Handshake,
  Inbox,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { motion } from "motion/react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Broker Management", href: "/admin/brokers", icon: Users },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div
      className="flex h-screen bg-background overflow-hidden"
      data-ocid="admin.layout"
    >
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 bg-[#06152E] text-white flex flex-col">
        {/* Logo */}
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

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                to={href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
                data-ocid={`admin.nav.${label.toLowerCase().replace(/ /g, "_")}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="admin-sidebar-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#C9A961] rounded-r-full"
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  />
                )}
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors duration-200"
            data-ocid="admin.logout_button"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 border-b border-border bg-card flex items-center px-6">
          <span className="text-sm text-muted-foreground">Admin Panel</span>
        </header>

        {/* Content */}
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

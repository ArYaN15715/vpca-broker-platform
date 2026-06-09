import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, getInitials } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Handshake,
  Home,
  Inbox,
  MessageSquare,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
  badge?: number;
}

const WORKSPACE_NAV: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: Home },
  { label: "Leads", to: "/dashboard/leads", icon: Inbox, badge: 5 },
  { label: "Properties", to: "/dashboard/properties", icon: Building2 },
  { label: "Clients", to: "/dashboard/clients", icon: Users },
  { label: "Deals", to: "/dashboard/deals", icon: Handshake },
  { label: "Requirements", to: "/dashboard/requirements", icon: Search },
  { label: "Visits", to: "/dashboard/visits", icon: Calendar, badge: 2 },
];

const INSIGHTS_NAV: NavItem[] = [
  { label: "Analytics", to: "/dashboard/analytics", icon: BarChart3 },
  {
    label: "Messages",
    to: "/dashboard/messages",
    icon: MessageSquare,
    badge: 3,
  },
];

const SETTINGS_NAV: NavItem[] = [
  { label: "Documents", to: "/dashboard/documents", icon: FileText },
  { label: "Profile", to: "/dashboard/profile", icon: Settings },
];

interface SidebarNavItemProps {
  item: NavItem;
  collapsed: boolean;
  onClick?: () => void;
}

function SidebarNavItem({ item, collapsed, onClick }: SidebarNavItemProps) {
  const { location } = useRouterState();
  const isActive = location.pathname === item.to;
  const Icon = item.icon;

  const content = (
    <Link
      to={item.to}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 rounded-xl transition-all duration-250 ease-out",
        collapsed ? "justify-center w-11 h-11 mx-auto" : "px-3.5 py-2.5 w-full",
        isActive
          ? "text-white shadow-sm"
          : "text-foreground/60 hover:text-foreground hover:bg-muted/50",
      )}
      style={
        isActive
          ? {
              backgroundColor: "#0A1F44",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.06), 0 1px 2px rgba(10,31,68,0.08)",
            }
          : undefined
      }
      data-ocid={`sidebar.nav.${item.label.toLowerCase().replace(" ", "_")}`}
    >
      {isActive && !collapsed && (
        <motion.span
          layoutId="sidebar-active-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 rounded-r-full"
          style={{ backgroundColor: "#C9A961" }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <Icon
        size={collapsed ? 20 : 18}
        className={cn(
          "flex-shrink-0 transition-all duration-200",
          isActive
            ? "text-white"
            : "text-foreground/50 group-hover:text-foreground/80",
        )}
        strokeWidth={isActive ? 2.5 : 1.8}
      />
      {!collapsed && (
        <span className="text-[13px] font-medium flex-1 truncate tracking-tight">
          {item.label}
        </span>
      )}
      {!collapsed && item.badge ? (
        <span
          className="ml-auto text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
          style={{
            backgroundColor: isActive ? "rgba(255,255,255,0.2)" : "#DC2626",
            color: "#ffffff",
          }}
        >
          {item.badge}
        </span>
      ) : null}
      {collapsed && item.badge ? (
        <span className="absolute -top-0.5 -right-0.5 text-[9px] font-bold bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-card">
          {item.badge}
        </span>
      ) : null}
    </Link>
  );

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={100}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="group">{content}</div>
          </TooltipTrigger>
          <TooltipContent
            side="right"
            sideOffset={12}
            className="bg-popover/95 backdrop-blur-sm border-border/60 text-foreground font-medium text-xs px-3 py-1.5"
          >
            {item.label}
            {item.badge ? (
              <span className="ml-2 text-[10px] text-muted-foreground">
                {item.badge} new
              </span>
            ) : null}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return <div className="group">{content}</div>;
}

interface SidebarContentProps {
  collapsed: boolean;
  onToggle?: () => void;
  onNavClick?: () => void;
  showToggle?: boolean;
}

export function SidebarContent({
  collapsed,
  onToggle,
  onNavClick,
  showToggle = true,
}: SidebarContentProps) {
  return (
    <div
      className="flex flex-col h-full border-r border-border/60"
      style={{
        background:
          "linear-gradient(180deg, rgba(248,250,252,0.98) 0%, rgba(241,245,249,0.95) 100%)",
      }}
    >
      {/* Logo + Collapse Toggle */}
      <div
        className={cn(
          "flex items-center border-b border-border/50 flex-shrink-0",
          collapsed
            ? "justify-center h-[64px] px-2"
            : "h-[64px] px-4 justify-between",
        )}
      >
        {!collapsed && <Logo size="sm" />}
        {showToggle && (
          <motion.button
            type="button"
            onClick={onToggle}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            className="p-1.5 rounded-lg hover:bg-muted/80 transition-colors flex-shrink-0 text-foreground/50 hover:text-foreground"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            data-ocid="sidebar.toggle"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </motion.button>
        )}
      </div>

      {/* Nav Sections */}
      <div className="flex-1 overflow-y-auto py-5 px-2.5 space-y-6">
        {/* Workspace */}
        <div>
          {!collapsed && (
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground/70 px-3 mb-2.5 select-none">
              Workspace
            </p>
          )}
          <div className="space-y-0.5">
            {WORKSPACE_NAV.map((item) => (
              <SidebarNavItem
                key={item.to}
                item={item}
                collapsed={collapsed}
                onClick={onNavClick}
              />
            ))}
          </div>
        </div>

        {/* Divider */}
        {!collapsed && <div className="mx-3 h-px bg-border/60" />}

        {/* Insights */}
        <div>
          {!collapsed && (
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground/70 px-3 mb-2.5 select-none">
              Insights
            </p>
          )}
          <div className="space-y-0.5">
            {INSIGHTS_NAV.map((item) => (
              <SidebarNavItem
                key={item.to}
                item={item}
                collapsed={collapsed}
                onClick={onNavClick}
              />
            ))}
          </div>
        </div>

        {/* Divider */}
        {!collapsed && <div className="mx-3 h-px bg-border/60" />}

        {/* Settings */}
        <div>
          {!collapsed && (
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground/70 px-3 mb-2.5 select-none">
              Settings
            </p>
          )}
          <div className="space-y-0.5">
            {SETTINGS_NAV.map((item) => (
              <SidebarNavItem
                key={item.to}
                item={item}
                collapsed={collapsed}
                onClick={onNavClick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mini Profile */}
      {!collapsed && (
        <div className="border-t border-border/50 p-3.5 flex-shrink-0">
          <div className="flex items-center gap-3 rounded-xl p-2.5 transition-all duration-200 hover:bg-muted/40 cursor-pointer group">
            <div className="relative flex-shrink-0">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white ring-2 ring-white/80 shadow-sm"
                style={{ backgroundColor: "#0A1F44" }}
              >
                {getInitials("Deepak Sharma")}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold truncate text-foreground leading-tight">
                Deepak Sharma
              </p>
              <p className="text-[11px] text-muted-foreground/80 leading-tight mt-0.5">
                Premium Broker
              </p>
            </div>
            <ChevronRight
              size={14}
              className="text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-colors flex-shrink-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function DashboardSidebar({
  collapsed,
  onToggle,
}: { collapsed: boolean; onToggle: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        data-ocid="dashboard.sidebar"
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:flex flex-col flex-shrink-0 h-screen sticky top-0 z-30"
        style={{
          boxShadow: collapsed
            ? "none"
            : "4px 0 24px rgba(10,31,68,0.04), 1px 0 4px rgba(10,31,68,0.02)",
        }}
      >
        <SidebarContent collapsed={collapsed} onToggle={onToggle} showToggle />
      </motion.aside>

      {/* Mobile Sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden h-10 w-10 rounded-xl"
            aria-label="Open sidebar"
            data-ocid="sidebar.mobile_trigger"
          >
            <div className="w-4 flex flex-col gap-[5px]">
              <span className="h-[2px] w-4 bg-foreground/70 rounded-full" />
              <span className="h-[2px] w-3 bg-foreground/70 rounded-full" />
              <span className="h-[2px] w-4 bg-foreground/70 rounded-full" />
            </div>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="p-0 w-[280px] border-r border-border/60"
          style={{
            background:
              "linear-gradient(180deg, rgba(248,250,252,0.98) 0%, rgba(241,245,249,0.95) 100%)",
          }}
        >
          <SidebarContent
            collapsed={false}
            showToggle={false}
            onNavClick={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}

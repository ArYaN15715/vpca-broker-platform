import { Logo } from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  CalendarPlus,
  ChevronDown,
  Inbox,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CommandPalette } from "./CommandPalette";

interface DashboardTopBarProps {
  onMenuToggle?: () => void;
}

export function DashboardTopBar({ onMenuToggle }: DashboardTopBarProps) {
  const [cmdOpen, setCmdOpen] = useState(false);

  return (
    <>
      <header
        className="h-[64px] flex items-center justify-between px-4 sm:px-5 sticky top-0 z-40 border-b border-border/60"
        style={{
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
        }}
        data-ocid="dashboard.topbar"
      >
        {/* Left: Hamburger + Logo (mobile) */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onMenuToggle}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="p-2 rounded-xl hover:bg-muted/70 transition-colors hidden lg:flex text-foreground/60 hover:text-foreground"
            aria-label="Toggle sidebar"
            data-ocid="topbar.sidebar_toggle"
          >
            <div className="w-4 flex flex-col gap-[5px]">
              <span className="h-[2px] w-4 bg-current rounded-full transition-all" />
              <span className="h-[2px] w-3 bg-current rounded-full transition-all" />
              <span className="h-[2px] w-4 bg-current rounded-full transition-all" />
            </div>
          </motion.button>
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
        </div>

        {/* Center: Search */}
        <motion.button
          type="button"
          onClick={() => setCmdOpen(true)}
          whileHover={{ scale: 1.01 }}
          className={cn(
            "hidden sm:flex items-center gap-2.5 h-10 px-4 rounded-xl border border-border/60",
            "text-sm text-muted-foreground/80 hover:text-muted-foreground transition-all duration-200",
            "w-80 max-w-full",
            "bg-muted/30 hover:bg-muted/60 hover:border-border/80 hover:shadow-sm",
          )}
          data-ocid="topbar.search_trigger"
          aria-label="Open command palette"
        >
          <Search size={16} className="text-muted-foreground/50" />
          <span className="flex-1 text-left text-[13px]">
            Search properties, clients, leads…
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-muted/80 text-[10px] font-mono text-muted-foreground/70 border border-border/50">
            ⌘K
          </kbd>
        </motion.button>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {/* Mobile search */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="sm:hidden h-9 w-9 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60"
            onClick={() => setCmdOpen(true)}
            data-ocid="topbar.mobile_search"
          >
            <Search size={18} />
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60"
                data-ocid="topbar.notifications"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
              <div className="px-4 py-3 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Notifications</p>
                  <span className="text-[10px] font-bold bg-red-500 text-white rounded-full px-2 py-0.5">
                    3
                  </span>
                </div>
              </div>
              <div className="py-1">
                <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Sparkles size={14} className="text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium leading-tight">
                        New lead assigned
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Rahul Patel is interested in 3BHK at Alkapuri
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1">
                        2 min ago
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CalendarPlus size={14} className="text-amber-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium leading-tight">
                        Site visit scheduled
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Tomorrow at 11:00 AM — Gotri Road property
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1">
                        1 hour ago
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MessageSquare size={14} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium leading-tight">
                        New message
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Priya Shah sent a message about pricing
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1">
                        3 hours ago
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-border/50">
                <button
                  type="button"
                  className="text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                >
                  View all notifications
                </button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Messages */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60"
                data-ocid="topbar.messages"
                aria-label="Messages"
              >
                <MessageSquare size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-0">
              <div className="px-4 py-3 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Messages</p>
                  <span className="text-[10px] font-bold bg-emerald-500 text-white rounded-full px-2 py-0.5">
                    2
                  </span>
                </div>
              </div>
              <div className="py-1">
                <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0A1F44] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                      PS
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate">
                        Priya Shah
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        Can we discuss the pricing for the 3BHK?
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/60 flex-shrink-0">
                      2m
                    </span>
                  </div>
                </div>
                <div className="px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0A1F44] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                      AK
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate">
                        Amit Kumar
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        I will be 10 minutes late for the visit
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/60 flex-shrink-0">
                      1h
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-border/50">
                <button
                  type="button"
                  className="text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors w-full text-center"
                >
                  Open messages
                </button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <div className="hidden sm:block">
            <ThemeToggle
              variant="ghost"
              className="h-9 w-9 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60"
            />
          </div>

          {/* Quick Add */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-white text-[13px] font-medium shadow-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #C9A961 0%, #B8934A 50%, #C9A961 100%)",
                  backgroundSize: "200% 200%",
                  boxShadow:
                    "0 2px 8px rgba(201,169,97,0.25), inset 0 1px 0 rgba(255,255,255,0.15)",
                }}
                data-ocid="topbar.quick_add_button"
              >
                <Plus size={15} strokeWidth={2.5} />
                <span className="hidden md:inline">Quick Add</span>
                <ChevronDown size={13} className="opacity-70" />
              </motion.button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 p-1.5">
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/properties"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.add_property"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0A1F44]/5 flex items-center justify-center">
                    <Building2 size={14} className="text-[#0A1F44]" />
                  </div>
                  Add Property
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/leads"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.add_lead"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0A1F44]/5 flex items-center justify-center">
                    <Inbox size={14} className="text-[#0A1F44]" />
                  </div>
                  Add Lead
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/clients"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.add_client"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0A1F44]/5 flex items-center justify-center">
                    <UserPlus size={14} className="text-[#0A1F44]" />
                  </div>
                  Add Client
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/visits"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.add_visit"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0A1F44]/5 flex items-center justify-center">
                    <CalendarPlus size={14} className="text-[#0A1F44]" />
                  </div>
                  Schedule Visit
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile Avatar */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-muted/60 transition-colors"
                data-ocid="topbar.profile_trigger"
                aria-label="Profile menu"
              >
                <Avatar className="h-8 w-8 ring-2 ring-border/50">
                  <AvatarFallback
                    className="text-[11px] font-bold text-white"
                    style={{ backgroundColor: "#0A1F44" }}
                  >
                    {getInitials("Deepak Sharma")}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown
                  size={13}
                  className="text-muted-foreground/50 hidden sm:block"
                />
              </motion.button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 p-1.5">
              <div className="px-3 py-2.5 mb-1">
                <p className="text-[13px] font-semibold">Deepak Sharma</p>
                <p className="text-[11px] text-muted-foreground">
                  deepak@vpcabrokers.in
                </p>
              </div>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/profile"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.my_profile"
                >
                  <User size={15} className="text-muted-foreground/70" /> My
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                <Link
                  to="/dashboard/profile"
                  className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]"
                  data-ocid="topbar.settings"
                >
                  <Settings size={15} className="text-muted-foreground/70" />{" "}
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem
                className="rounded-lg cursor-pointer flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-destructive focus:text-destructive"
                data-ocid="topbar.logout"
              >
                <LogOut size={15} /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}

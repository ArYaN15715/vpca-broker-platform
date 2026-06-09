import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getClientDetail, getClients } from "@/services/api";
import type { Client } from "@/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  Download,
  FileText,
  Home,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Search,
  Send,
  Sparkles,
  Star,
  User,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatBudget(min: number, max: number) {
  const fmt = (n: number) =>
    n >= 10000000
      ? `₹${(n / 10000000).toFixed(1)}Cr`
      : n >= 100000
        ? `₹${(n / 100000).toFixed(0)}L`
        : `₹${n.toLocaleString("en-IN")}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatRelativeDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return formatDate(iso);
}

const STATUS_CONFIG: Record<
  string,
  { dot: string; ring: string; label: string }
> = {
  Active: {
    dot: "bg-emerald-500",
    ring: "ring-emerald-500/30",
    label: "Active",
  },
  Inactive: {
    dot: "bg-slate-400",
    ring: "ring-slate-400/30",
    label: "Inactive",
  },
  Converted: {
    dot: "bg-[#C9A961]",
    ring: "ring-[#C9A961]/30",
    label: "Converted",
  },
};

const TAB_ITEMS = [
  { value: "overview", label: "Overview" },
  { value: "properties", label: "Properties Shown" },
  { value: "notes", label: "Notes" },
  { value: "documents", label: "Documents" },
  { value: "timeline", label: "Timeline" },
];

/* ─── Skeletons ─────────────────────────────────────────────────────────────── */

function ClientListSkeleton() {
  return (
    <div className="space-y-1 p-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={`client-skel-${String(i)}`}
          className="flex items-center gap-3 px-3 py-3 rounded-xl"
        >
          <Skeleton className="w-11 h-11 rounded-full flex-shrink-0 skeleton-shimmer" />
          <div className="space-y-2 flex-1 min-w-0">
            <Skeleton className="h-3.5 w-32 skeleton-shimmer" />
            <Skeleton className="h-2.5 w-20 skeleton-shimmer" />
          </div>
          <Skeleton className="w-2 h-2 rounded-full flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="p-6 space-y-6" data-ocid="clients.detail.loading_state">
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full skeleton-shimmer" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-48 skeleton-shimmer" />
          <Skeleton className="h-3.5 w-24 skeleton-shimmer" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton
            key={`detail-skel-${String(i)}`}
            className="h-12 rounded-xl skeleton-shimmer"
          />
        ))}
      </div>
      <Skeleton className="h-24 rounded-2xl skeleton-shimmer" />
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24 skeleton-shimmer" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={`tag-skel-${String(i)}`}
              className="h-7 w-20 rounded-full skeleton-shimmer"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Mock data for tabs that need richer content ─────────────────────────── */

const MOCK_DOCUMENTS = [
  {
    id: "d1",
    name: "Client Agreement.pdf",
    type: "PDF" as const,
    date: "2024-01-15",
    size: "2.4 MB",
  },
  {
    id: "d2",
    name: "Property Preferences.jpg",
    type: "JPG" as const,
    date: "2024-01-10",
    size: "1.8 MB",
  },
  {
    id: "d3",
    name: "ID Verification.pdf",
    type: "PDF" as const,
    date: "2024-01-08",
    size: "890 KB",
  },
];

const MOCK_TIMELINE = [
  {
    icon: Activity,
    label: "Client added to system",
    date: "2024-01-05T10:30:00Z",
    type: "system",
  },
  {
    icon: Phone,
    label: "Initial consultation call",
    date: "2024-01-06T14:00:00Z",
    type: "call",
  },
  {
    icon: Building2,
    label: "Property site visit scheduled",
    date: "2024-01-10T09:00:00Z",
    type: "visit",
  },
  {
    icon: Mail,
    label: "Property brochure sent",
    date: "2024-01-12T16:30:00Z",
    type: "email",
  },
  {
    icon: Phone,
    label: "Follow-up call",
    date: "2024-01-15T11:00:00Z",
    type: "call",
  },
];

const MOCK_NOTES = [
  {
    id: "n1",
    content:
      "Client prefers properties in Alkapuri and Vasna Road areas. Budget flexible up to ₹1.5Cr for the right property.",
    author: "You",
    authorInitials: "YO",
    date: "2024-01-15T10:30:00Z",
  },
  {
    id: "n2",
    content:
      "Wants to see 3BHK options first. Mentioned urgency due to school admissions for children.",
    author: "You",
    authorInitials: "YO",
    date: "2024-01-12T14:00:00Z",
  },
];

/* ─── Sub-components ──────────────────────────────────────────────────────── */

function ClientAvatar({
  name,
  size = "md",
  status,
}: { name: string; size?: "sm" | "md" | "lg" | "xl"; status?: string }) {
  const sizeClasses = {
    sm: "w-9 h-9 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-base",
    xl: "w-20 h-20 text-xl",
  };
  const statusCfg = status ? STATUS_CONFIG[status] : null;
  return (
    <div className="relative flex-shrink-0">
      <div
        className={cn(
          "rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white flex items-center justify-center font-semibold font-display",
          sizeClasses[size],
          statusCfg &&
            `ring-2 ${statusCfg.ring} ring-offset-2 ring-offset-background`,
        )}
      >
        {getInitials(name)}
      </div>
      {statusCfg && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background",
            statusCfg.dot,
          )}
        />
      )}
    </div>
  );
}

function ContactChip({
  icon: Icon,
  label,
  value,
  href,
  accent = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
  accent?: boolean;
}) {
  const content = (
    <div
      className={cn(
        "flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 group",
        accent
          ? "bg-gradient-to-r from-[#0A1F44]/5 to-[#C9A961]/5 border-[#C9A961]/20 hover:border-[#C9A961]/40 hover:shadow-premium"
          : "bg-card border-border hover:border-[#0A1F44]/20 hover:shadow-elevated",
      )}
    >
      <div
        className={cn(
          "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
          accent
            ? "bg-[#C9A961]/10 text-[#C9A961]"
            : "bg-muted text-muted-foreground group-hover:bg-[#0A1F44]/10 group-hover:text-[#0A1F44]",
        )}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
          {label}
        </p>
        <p className="text-sm font-semibold text-foreground truncate">
          {value}
        </p>
      </div>
    </div>
  );
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        {content}
      </a>
    );
  }
  return content;
}

function PreferenceTag({
  children,
  variant = "default",
}: { children: React.ReactNode; variant?: "default" | "location" | "type" }) {
  const variants = {
    default:
      "bg-[#0A1F44]/5 text-[#0A1F44] border-[#0A1F44]/10 dark:bg-[#C9A961]/10 dark:text-[#C9A961] dark:border-[#C9A961]/20",
    location:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800",
    type: "bg-[#C9A961]/10 text-[#8B7355] border-[#C9A961]/20 dark:text-[#C9A961]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border",
        variants[variant],
      )}
    >
      {children}
    </span>
  );
}

function DocumentCard({
  doc,
  index,
}: { doc: (typeof MOCK_DOCUMENTS)[0]; index: number }) {
  const iconColors: Record<string, string> = {
    PDF: "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:text-red-400",
    JPG: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400",
    PNG: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400",
    DOCX: "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.08,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-elevated transition-all duration-300 group"
      data-ocid={`clients.document.${index + 1}`}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border",
          iconColors[doc.type] || iconColors.PDF,
        )}
      >
        <FileText className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground truncate">
          {doc.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {doc.type} • {doc.size} • {formatDate(doc.date)}
        </p>
      </div>
      <Button
        size="sm"
        variant="ghost"
        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
        data-ocid={`clients.document_download.${index + 1}`}
      >
        <Download className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}

function TimelineItem({
  item,
  index,
  isLast,
}: { item: (typeof MOCK_TIMELINE)[0]; index: number; isLast: boolean }) {
  const typeColors: Record<string, string> = {
    system:
      "bg-[#0A1F44]/10 text-[#0A1F44] dark:bg-[#C9A961]/20 dark:text-[#C9A961]",
    call: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
    visit: "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
    email:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        delay: index * 0.1,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex gap-4"
      data-ocid={`clients.timeline.${index + 1}`}
    >
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center",
            typeColors[item.type] || typeColors.system,
          )}
        >
          <item.icon className="w-4 h-4" />
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-2" />}
      </div>
      <div className={cn("pb-6", isLast && "pb-0")}>
        <p className="text-sm font-medium text-foreground">{item.label}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatRelativeDate(item.date)}
        </p>
      </div>
    </motion.div>
  );
}

function NoteCard({
  note,
  index,
}: { note: (typeof MOCK_NOTES)[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.1,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="p-4 rounded-xl border border-border bg-card hover:shadow-elevated transition-all duration-300"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0A1F44] to-[#142C5C] text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
          {note.authorInitials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-sm font-semibold text-foreground">
              {note.author}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatRelativeDate(note.date)}
            </span>
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed">
            {note.content}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────────── */

export default function ClientsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [aiDismissed, setAiDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [showMobileDetail, setShowMobileDetail] = useState(false);

  // 🔌 BACKEND HOOK: getClients()
  const { data: rawClients, isLoading } = useQuery<Client[]>({
    queryKey: ["clients"],
    queryFn: () => getClients(),
  });
  const clients = rawClients ?? [];

  // Auto-select first client
  if (!selectedId && clients.length > 0 && !isLoading) {
    setSelectedId(clients[0].id);
  }

  // 🔌 BACKEND HOOK: getClientDetail()
  const { data: client, isLoading: isDetailLoading } = useQuery({
    queryKey: ["client", selectedId],
    queryFn: () => getClientDetail(selectedId!),
    enabled: !!selectedId,
  });

  const saveNote = useMutation({
    mutationFn: async () => {
      // 🔌 BACKEND HOOK: saveClientNote(selectedId, noteText)
      await new Promise((r) => setTimeout(r, 500));
    },
    onSuccess: () => {
      toast.success("Note saved!");
      setNoteText("");
    },
  });

  const activeClient =
    selectedId && clients.length > 0
      ? (clients.find((c) => c.id === selectedId) ?? clients[0])
      : null;

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSelectClient = (id: string) => {
    setSelectedId(id);
    setShowMobileDetail(true);
  };

  const handleBackToList = () => {
    setShowMobileDetail(false);
  };

  const currentClient = client ?? activeClient;

  if (!currentClient) return null;

  return (
    <DashboardLayout>
      <div
        className="flex h-[calc(100vh-8rem)] gap-0 overflow-hidden rounded-2xl border border-border bg-card depth-2"
        data-ocid="clients.page"
      >
        {/* ═══════════════════════════════════════════════════════════════
            LEFT PANE — Client List
            ═══════════════════════════════════════════════════════════════ */}
        <div
          className={cn(
            "flex-shrink-0 border-r border-border flex flex-col bg-card",
            "w-full md:w-80",
            showMobileDetail && "hidden md:flex",
          )}
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-3 border-b border-border">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h1 className="font-display font-bold text-lg text-foreground tracking-tight">
                  Clients
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {clients.length} total clients
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#0A1F44]/5 flex items-center justify-center">
                <Users className="w-4 h-4 text-[#0A1F44]/60" />
              </div>
            </div>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border bg-background",
                  "border-border text-foreground placeholder:text-muted-foreground",
                  "focus:outline-none focus:border-[#C9A961]/50 focus:ring-2 focus:ring-[#C9A961]/20",
                  "transition-all duration-200",
                )}
                data-ocid="clients.search_input"
              />
            </div>
          </div>

          {/* List */}
          {isLoading ? (
            <ClientListSkeleton />
          ) : filteredClients.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No clients found"
              description={
                searchQuery ? "Try a different search term." : "No clients yet."
              }
              variant="compact"
            />
          ) : (
            <div
              className="flex-1 overflow-y-auto p-2"
              data-ocid="clients.list"
            >
              <AnimatePresence mode="popLayout">
                {filteredClients.map((c, idx) => {
                  const isActive = selectedId === c.id;
                  const statusCfg =
                    STATUS_CONFIG[c.status] || STATUS_CONFIG.Inactive;
                  return (
                    <motion.button
                      type="button"
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{
                        delay: idx * 0.03,
                        duration: 0.3,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      key={c.id}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all duration-200",
                        "border-l-[3px]",
                        isActive
                          ? "bg-[#0A1F44] border-l-[#C9A961] shadow-elevated"
                          : "bg-transparent border-l-transparent hover:bg-muted/60",
                      )}
                      onClick={() => handleSelectClient(c.id)}
                      data-ocid={`clients.item.${idx + 1}`}
                    >
                      <ClientAvatar name={c.name} size="md" status={c.status} />
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "font-semibold text-sm truncate font-display",
                            isActive ? "text-white" : "text-foreground",
                          )}
                        >
                          {c.name}
                        </p>
                        <p
                          className={cn(
                            "text-xs flex items-center gap-1.5 mt-0.5",
                            isActive
                              ? "text-white/60"
                              : "text-muted-foreground",
                          )}
                        >
                          <Clock className="w-3 h-3" />
                          {formatRelativeDate(c.lastContact)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full flex-shrink-0",
                          statusCfg.dot,
                          isActive && "ring-2 ring-white/30",
                        )}
                      />
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            RIGHT PANE — Client Detail
            ═══════════════════════════════════════════════════════════════ */}
        <div
          className={cn(
            "flex-1 min-w-0 flex flex-col bg-background overflow-hidden",
            !showMobileDetail && "hidden md:flex",
          )}
        >
          {/* Mobile back button */}
          <div className="md:hidden flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToList}
              className="h-8 px-2"
              data-ocid="clients.mobile_back_button"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </div>

          {!selectedId || !activeClient ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={Users}
                title="Select a client"
                description="Choose a client from the list to view their full profile and activity."
              />
            </div>
          ) : isDetailLoading ? (
            <DetailSkeleton />
          ) : !activeClient ? null : (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* ─── AI Suggestion Banner ───────────────────────────── */}
              <AnimatePresence>
                {!aiDismissed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div
                      className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-emerald-50/80 to-[#C9A961]/5 dark:from-emerald-950/20 dark:to-[#C9A961]/10 border-b border-emerald-200/60 dark:border-emerald-800/40"
                      data-ocid="clients.ai_banner"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300 flex-1">
                        3 new properties match this client's preferences
                      </span>
                      <Button
                        size="sm"
                        className="h-8 px-4 text-xs bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white rounded-lg shadow-lg shadow-[#0A1F44]/20"
                        data-ocid="clients.ai_view_button"
                      >
                        View Matches
                        <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                      <button
                        type="button"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/40 transition-colors"
                        onClick={() => setAiDismissed(true)}
                        aria-label="Dismiss"
                        data-ocid="clients.ai_dismiss_button"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ─── Client Header ────────────────────────────────── */}
              <div className="px-5 py-5 border-b border-border bg-gradient-to-r from-card via-card to-background">
                <div className="flex items-start gap-4">
                  <ClientAvatar
                    name={activeClient.name}
                    size="xl"
                    status={activeClient.status}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="font-display font-bold text-xl text-foreground tracking-tight">
                        {activeClient.name}
                      </h2>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs font-medium border-0 px-2.5 py-0.5 rounded-full",
                          activeClient.status === "Active" &&
                            "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
                          activeClient.status === "Inactive" &&
                            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
                          activeClient.status === "Converted" &&
                            "bg-[#C9A961]/10 text-[#8B7355] dark:text-[#C9A961]",
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full mr-1.5",
                            STATUS_CONFIG[activeClient.status]?.dot ||
                              "bg-muted-foreground",
                          )}
                        />
                        {activeClient.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Client since {formatDate(activeClient.createdAt)}
                    </p>
                    {/* Contact action chips */}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <a
                        href={`tel:${activeClient.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1F44]/5 hover:bg-[#0A1F44]/10 text-[#0A1F44] text-xs font-medium transition-colors"
                        data-ocid="clients.call_link"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                      <a
                        href={`mailto:${activeClient.email}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1F44]/5 hover:bg-[#0A1F44]/10 text-[#0A1F44] text-xs font-medium transition-colors"
                        data-ocid="clients.email_link"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </a>
                      <a
                        href={`https://wa.me/${activeClient.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium transition-colors"
                        data-ocid="clients.whatsapp_link"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── Tabs ─────────────────────────────────────────── */}
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="flex-1 flex flex-col overflow-hidden"
              >
                <div className="px-5 pt-4 pb-0 border-b border-border bg-card/50">
                  <TabsList
                    className="bg-transparent p-0 h-auto gap-1"
                    data-ocid="clients.tabs"
                  >
                    {TAB_ITEMS.map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className={cn(
                          "relative px-4 py-2.5 text-sm font-medium rounded-none border-b-2 border-transparent",
                          "data-[state=active]:border-b-[#0A1F44] data-[state=active]:text-[#0A1F44] data-[state=active]:shadow-none data-[state=active]:bg-transparent",
                          "text-muted-foreground hover:text-foreground transition-colors",
                          "dark:data-[state=active]:border-b-[#C9A961] dark:data-[state=active]:text-[#C9A961]",
                        )}
                        data-ocid={`clients.tab.${tab.value}`}
                      >
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                <div className="flex-1 overflow-y-auto">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {/* ═════ OVERVIEW TAB ═════ */}
                      <TabsContent
                        value="overview"
                        className="p-5 space-y-5 mt-0"
                      >
                        {/* Contact Info Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <ContactChip
                            icon={Phone}
                            label="Phone"
                            value={currentClient.phone}
                            href={`tel:${currentClient.phone}`}
                          />
                          <ContactChip
                            icon={Mail}
                            label="Email"
                            value={currentClient.email}
                            href={`mailto:${currentClient.email}`}
                          />
                          <ContactChip
                            icon={MessageCircle}
                            label="WhatsApp"
                            value={currentClient.phone}
                            href={`https://wa.me/${currentClient.phone.replace(/\D/g, "")}`}
                          />
                          <ContactChip
                            icon={IndianRupee}
                            label="Budget Range"
                            value={formatBudget(
                              currentClient.preferences.budget.min,
                              currentClient.preferences.budget.max,
                            )}
                            accent
                          />
                        </div>

                        {/* Budget Display */}
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0A1F44]/5 via-[#0A1F44]/3 to-[#C9A961]/5 border border-[#0A1F44]/10 dark:from-[#0A1F44]/20 dark:via-[#0A1F44]/10 dark:to-[#C9A961]/10 dark:border-[#C9A961]/10">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">
                            Budget Range
                          </p>
                          <p className="font-mono text-3xl font-bold text-[#0A1F44] dark:text-[#C9A961] tracking-tight">
                            {formatBudget(
                              currentClient.preferences.budget.min,
                              currentClient.preferences.budget.max,
                            )}
                          </p>
                          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5" />
                              {currentClient.preferences.bedrooms || 3} BHK
                              preferred
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5" />
                              {currentClient.preferences.transaction}
                            </span>
                          </div>
                        </div>

                        {/* Preferences */}
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Preferences
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {currentClient.preferences.propertyTypes.map(
                              (t) => (
                                <PreferenceTag key={t} variant="type">
                                  {t}
                                </PreferenceTag>
                              ),
                            )}
                            {currentClient.preferences.locations.map((l) => (
                              <PreferenceTag key={l} variant="location">
                                <MapPin className="w-3 h-3 mr-1" />
                                {l}
                              </PreferenceTag>
                            ))}
                            <PreferenceTag>
                              {currentClient.preferences.transaction}
                            </PreferenceTag>
                          </div>
                        </div>

                        {/* Quick Note */}
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Quick Note
                          </p>
                          <div className="space-y-3">
                            <Textarea
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="Add a quick note about this client..."
                              className="h-24 resize-none text-sm rounded-xl border-border bg-card focus:border-[#C9A961]/50 focus:ring-2 focus:ring-[#C9A961]/20 transition-all duration-200 placeholder:text-muted-foreground/60"
                              data-ocid="clients.quick_note_input"
                            />
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                onClick={() => saveNote.mutate()}
                                disabled={
                                  !noteText.trim() || saveNote.isPending
                                }
                                className={cn(
                                  "h-9 px-5 rounded-xl text-sm font-semibold transition-all duration-200",
                                  "bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75]",
                                  "text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30",
                                  "hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0",
                                )}
                                data-ocid="clients.save_note_button"
                              >
                                {saveNote.isPending ? (
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{
                                      repeat: Number.POSITIVE_INFINITY,
                                      duration: 1,
                                      ease: "linear",
                                    }}
                                  >
                                    <Sparkles className="w-4 h-4" />
                                  </motion.div>
                                ) : (
                                  <>
                                    <Check className="w-4 h-4 mr-1.5" />
                                    Save Note
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      {/* ═════ PROPERTIES SHOWN TAB ═════ */}
                      <TabsContent value="properties" className="p-5 mt-0">
                        {currentClient.propertiesShown.length === 0 ? (
                          <EmptyState
                            icon={Home}
                            title="No properties shown"
                            description="Properties you show this client will appear here."
                            variant="compact"
                          />
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {currentClient.propertiesShown.map((pid, i) => (
                              <motion.div
                                key={pid}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  delay: i * 0.08,
                                  duration: 0.4,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
                                data-ocid={`clients.property.${i + 1}`}
                              >
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0A1F44]/10 to-[#C9A961]/10 flex items-center justify-center flex-shrink-0 group-hover:from-[#0A1F44]/20 group-hover:to-[#C9A961]/20 transition-colors">
                                  <Building2 className="w-6 h-6 text-[#0A1F44]/60 group-hover:text-[#0A1F44] transition-colors" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-foreground truncate">
                                    {pid}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    Property ID
                                  </p>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </TabsContent>

                      {/* ═════ NOTES TAB ═════ */}
                      <TabsContent value="notes" className="p-5 mt-0 space-y-4">
                        {currentClient.notes ? (
                          <NoteCard
                            note={{
                              id: "client-note",
                              content: currentClient.notes,
                              author: "System",
                              authorInitials: "SY",
                              date: currentClient.createdAt,
                            }}
                            index={0}
                          />
                        ) : null}
                        {MOCK_NOTES.map((note, i) => (
                          <NoteCard
                            key={note.id}
                            note={note}
                            index={currentClient.notes ? i + 1 : i}
                          />
                        ))}
                        {/* Add Note */}
                        <div className="pt-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Add Note
                          </p>
                          <div className="space-y-3">
                            <Textarea
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="Write a new note..."
                              className="h-24 resize-none text-sm rounded-xl border-border bg-card focus:border-[#C9A961]/50 focus:ring-2 focus:ring-[#C9A961]/20 transition-all duration-200 placeholder:text-muted-foreground/60"
                              data-ocid="clients.notes_textarea"
                            />
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                onClick={() => saveNote.mutate()}
                                disabled={
                                  !noteText.trim() || saveNote.isPending
                                }
                                className={cn(
                                  "h-9 px-5 rounded-xl text-sm font-semibold transition-all duration-200",
                                  "bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75]",
                                  "text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30",
                                  "hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50",
                                )}
                                data-ocid="clients.notes_save_button"
                              >
                                {saveNote.isPending ? (
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{
                                      repeat: Number.POSITIVE_INFINITY,
                                      duration: 1,
                                      ease: "linear",
                                    }}
                                  >
                                    <Sparkles className="w-4 h-4" />
                                  </motion.div>
                                ) : (
                                  <>
                                    <Send className="w-4 h-4 mr-1.5" />
                                    Add Note
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      {/* ═════ DOCUMENTS TAB ═════ */}
                      <TabsContent
                        value="documents"
                        className="p-5 mt-0 space-y-3"
                      >
                        {MOCK_DOCUMENTS.map((doc, i) => (
                          <DocumentCard key={doc.id} doc={doc} index={i} />
                        ))}
                      </TabsContent>

                      {/* ═════ TIMELINE TAB ═════ */}
                      <TabsContent value="timeline" className="p-5 mt-0">
                        <div className="space-y-0">
                          {MOCK_TIMELINE.map((item, i) => (
                            <TimelineItem
                              key={`tl-${String(i)}`}
                              item={item}
                              index={i}
                              isLast={i === MOCK_TIMELINE.length - 1}
                            />
                          ))}
                        </div>
                      </TabsContent>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

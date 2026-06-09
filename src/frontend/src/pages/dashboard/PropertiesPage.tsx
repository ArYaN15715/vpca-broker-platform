import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  SkeletonPropertyCard,
  SkeletonTable,
} from "@/components/shared/SkeletonCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createProperty, getProperties } from "@/services/api";
import type {
  Property,
  PropertyStatus,
  PropertyType,
  TransactionType,
} from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Building2,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit,
  Eye,
  Grid3X3,
  LayoutGrid,
  MapPin,
  Megaphone,
  MoreVertical,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formatCurrency = (n: number) =>
  n >= 10000000
    ? `₹${(n / 10000000).toFixed(1)}Cr`
    : n >= 100000
      ? `₹${(n / 100000).toFixed(0)}L`
      : `₹${n.toLocaleString("en-IN")}`;

const STEPS = ["Basic Info", "Location & Details", "Status & Publish"] as const;

const schema = z.object({
  title: z.string().min(3, "Title required"),
  type: z.string().min(1, "Type required"),
  transaction: z.string().min(1, "Transaction required"),
  price: z.coerce.number().positive("Price required"),
  area: z.coerce.number().positive("Area required"),
  area_unit: z.string().optional(),
  location_area: z.string().min(1, "Area/locality required"),
  description: z.string().optional(),
  status: z.string().min(1, "Status required"),
});

type FormData = {
  title: string;
  type: string;
  transaction: string;
  price: number;
  area: number;
  area_unit?: string;
  location_area: string;
  description?: string;
  status: string;
};

export function PropertiesPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"table" | "grid">("table");
  const [tab, setTab] = useState<
    "all" | "Buy" | "Rent" | "Commercial" | "Residential"
  >("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortCol, setSortCol] = useState<"title" | "price" | "area">("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["properties"],
    // 🔌 BACKEND HOOK: Replace with actual API
    queryFn: () => getProperties(),
  });

  const mutation = useMutation({
    mutationFn: (data: Partial<Property>) => createProperty(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast.success("Property added successfully");
      setSheetOpen(false);
      setStep(0);
      reset();
    },
    onError: () => toast.error("Failed to add property"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<FormData>({ resolver: zodResolver(schema) as any });

  const filtered = useMemo(() => {
    let r = properties;
    if (tab !== "all") {
      if (tab === "Commercial") {
        r = r.filter((p) => p.type === "Office" || p.type === "Shop");
      } else if (tab === "Residential") {
        r = r.filter(
          (p) =>
            p.type === "Apartment" ||
            p.type === "Villa" ||
            p.type === "Bungalow" ||
            p.type === "Plot",
        );
      } else {
        r = r.filter((p) => p.transaction === tab);
      }
    }
    if (statusFilter !== "all") r = r.filter((p) => p.status === statusFilter);
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.area.toLowerCase().includes(q),
      );
    }
    return [...r].sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [properties, tab, statusFilter, search, sortCol, sortDir]);

  const allSelected =
    filtered.length > 0 && filtered.every((p) => selected.has(p.id));

  function toggleSort(col: typeof sortCol) {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(col);
      setSortDir("asc");
    }
  }

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((p) => p.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const onSubmit = (data: FormData) => {
    // 🔌 BACKEND HOOK: createProperty()
    mutation.mutate({
      title: data.title,
      type: data.type as PropertyType,
      transaction: data.transaction as TransactionType,
      price: data.price,
      area: data.area,
      description: data.description ?? "",
      status: data.status as PropertyStatus,
      location: { area: data.location_area, city: "Vadodara", pincode: "" },
    });
  };

  const SortIcon = ({ col }: { col: typeof sortCol }) =>
    sortCol === col ? (
      sortDir === "asc" ? (
        <ChevronUp className="w-3 h-3 ml-1" />
      ) : (
        <ChevronDown className="w-3 h-3 ml-1" />
      )
    ) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6" data-ocid="properties.page">
        {/* ─── Premium Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-2">
          <div>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-foreground tracking-tight leading-tight">
              Properties
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 font-medium">
              {properties.length} total listings · {filtered.length} shown
            </p>
          </div>
          <Button
            onClick={() => {
              setSheetOpen(true);
              setStep(0);
              reset();
            }}
            className="bg-gradient-to-r from-[#C9A961] via-[#D4B978] to-[#C9A961] hover:from-[#b8973f] hover:via-[#c9a961] hover:to-[#b8973f] text-white font-semibold rounded-xl gap-2 shadow-lg shadow-[#C9A961]/25 hover:shadow-xl hover:shadow-[#C9A961]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 h-11 px-6"
            data-ocid="properties.add_button"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </Button>
        </div>

        {/* ─── Premium Filter Strip ───────────────────────────────── */}
        <div className="sticky top-0 z-20 -mx-2 px-2 py-3 bg-background/80 backdrop-blur-xl border-y border-border/50">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Transaction Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/60 border border-border/50">
              {(
                ["all", "Buy", "Rent", "Commercial", "Residential"] as const
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-semibold rounded-lg transition-all duration-300",
                    tab === t
                      ? "bg-[#0A1F44] text-white shadow-md"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                  data-ocid={`properties.tab.${t.toLowerCase()}`}
                >
                  {t === "all" ? "All" : t}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                className="w-40 rounded-xl border-border/60 bg-card h-10"
                data-ocid="properties.status_select"
              >
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Sold">Sold</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by property name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 rounded-xl border-border/60 bg-card h-10 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50"
                data-ocid="properties.search_input"
              />
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/60 border border-border/50">
              <button
                type="button"
                onClick={() => setView("table")}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300",
                  view === "table"
                    ? "bg-[#0A1F44] text-white shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                )}
                data-ocid="properties.table_view_toggle"
              >
                <Grid3X3 className="w-4 h-4" />
                <span className="hidden sm:inline">Table</span>
              </button>
              <button
                type="button"
                onClick={() => setView("grid")}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300",
                  view === "grid"
                    ? "bg-[#0A1F44] text-white shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                )}
                data-ocid="properties.grid_view_toggle"
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden sm:inline">Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* ─── Bulk Action Bar ────────────────────────────────────── */}
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0A1F44] to-[#142C5C] text-white text-sm shadow-lg shadow-[#0A1F44]/20"
            data-ocid="properties.bulk_bar"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#C9A961] flex items-center justify-center text-xs font-bold text-[#0A1F44]">
                {selected.size}
              </div>
              <span className="font-semibold">selected</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <div className="flex gap-1.5 ml-auto">
              <Button
                size="sm"
                variant="ghost"
                className="text-white/80 hover:text-white hover:bg-white/10 h-8 gap-1.5"
                onClick={() => setSelected(new Set())}
                data-ocid="properties.bulk_clear"
              >
                Clear
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-[#C9A961] hover:text-[#D4B978] hover:bg-white/10 h-8 gap-1.5"
                data-ocid="properties.bulk_promote"
              >
                <Megaphone className="w-3.5 h-3.5" /> Promote
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-red-300 hover:text-red-200 hover:bg-white/10 h-8 gap-1.5"
                data-ocid="properties.bulk_delete"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </Button>
            </div>
          </motion.div>
        )}

        {/* ─── Content ────────────────────────────────────────────── */}
        {isLoading ? (
          view === "grid" ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
              data-ocid="properties.loading_state"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholder
                <SkeletonPropertyCard key={i} />
              ))}
            </div>
          ) : (
            <div
              className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm"
              data-ocid="properties.loading_state"
            >
              <SkeletonTable rows={6} />
            </div>
          )
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No properties found"
            description="Add your first listing or adjust your filters to see results."
            actionLabel="Add Property"
            onAction={() => setSheetOpen(true)}
            data-ocid="properties.empty_state"
          />
        ) : view === "table" ? (
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40 border-b border-border">
                  <TableHead className="w-12 py-4">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={toggleAll}
                      className="border-border data-[state=checked]:bg-[#0A1F44] data-[state=checked]:border-[#0A1F44]"
                      data-ocid="properties.select_all"
                    />
                  </TableHead>
                  <TableHead className="w-14 py-4" />
                  <TableHead className="py-4">
                    <button
                      type="button"
                      className="flex items-center gap-1 font-semibold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => toggleSort("title")}
                    >
                      Property <SortIcon col="title" />
                    </button>
                  </TableHead>
                  <TableHead className="py-4 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Type
                  </TableHead>
                  <TableHead className="py-4">
                    <button
                      type="button"
                      className="flex items-center gap-1 font-semibold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => toggleSort("price")}
                    >
                      Price <SortIcon col="price" />
                    </button>
                  </TableHead>
                  <TableHead className="py-4">
                    <button
                      type="button"
                      className="flex items-center gap-1 font-semibold text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => toggleSort("area")}
                    >
                      Area <SortIcon col="area" />
                    </button>
                  </TableHead>
                  <TableHead className="py-4 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Status
                  </TableHead>
                  <TableHead className="w-12 py-4" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p, i) => (
                  <TableRow
                    key={p.id}
                    className={cn(
                      "group transition-all duration-200 border-b border-border/50 cursor-pointer",
                      hoveredRow === p.id && "bg-muted/30",
                      selected.has(p.id) && "bg-[#0A1F44]/[0.03]",
                    )}
                    onMouseEnter={() => setHoveredRow(p.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    data-ocid={`properties.item.${i + 1}`}
                  >
                    <TableCell className="py-4">
                      <Checkbox
                        checked={selected.has(p.id)}
                        onCheckedChange={() => toggleOne(p.id)}
                        className="border-border data-[state=checked]:bg-[#0A1F44] data-[state=checked]:border-[#0A1F44]"
                        data-ocid={`properties.checkbox.${i + 1}`}
                      />
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center overflow-hidden group-hover:shadow-md transition-shadow duration-200">
                        <Building2 className="w-5 h-5 text-muted-foreground/60" />
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="font-semibold text-foreground truncate max-w-[220px] group-hover:text-[#0A1F44] dark:group-hover:text-[#C9A961] transition-colors">
                        {p.title}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="w-3 h-3 text-[#C9A961]" />
                        {p.location.area}, {p.location.city}
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge
                        variant="outline"
                        className="text-xs font-medium border-border/60 bg-muted/30"
                      >
                        {p.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="font-mono font-bold text-[#0A1F44] dark:text-foreground text-base tabular-nums">
                        {formatCurrency(p.price)}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-muted-foreground text-sm">
                      {p.area.toLocaleString()}{" "}
                      <span className="text-xs text-muted-foreground/60">
                        sqft
                      </span>
                    </TableCell>
                    <TableCell className="py-4">
                      <StatusBadge status={p.status} size="sm" />
                    </TableCell>
                    <TableCell className="py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            data-ocid={`properties.actions_menu.${i + 1}`}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            data-ocid={`properties.view_button.${i + 1}`}
                          >
                            <Eye className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            data-ocid={`properties.edit_button.${i + 1}`}
                          >
                            <Edit className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            data-ocid={`properties.duplicate_button.${i + 1}`}
                          >
                            <Copy className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            data-ocid={`properties.promote_button.${i + 1}`}
                          >
                            <Megaphone className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                            Promote
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer"
                            data-ocid={`properties.archive_button.${i + 1}`}
                          >
                            <Archive className="w-3.5 h-3.5 text-muted-foreground" />{" "}
                            Archive
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                            data-ocid={`properties.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          /* ─── Premium Grid View ──────────────────────────────────── */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((p, i) => (
              <div
                key={p.id}
                className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:shadow-[#0A1F44]/8 hover:-translate-y-1 transition-all duration-400 cursor-pointer"
                data-ocid={`properties.item.${i + 1}`}
              >
                <div className="relative aspect-[16/10] bg-gradient-to-br from-muted to-muted/30 flex items-center justify-center overflow-hidden">
                  <Building2 className="w-12 h-12 text-muted-foreground/30 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44]/80 via-[#0A1F44]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-end justify-center pb-4">
                    <Button
                      size="sm"
                      className="bg-white/90 hover:bg-white text-[#0A1F44] font-semibold rounded-lg shadow-lg translate-y-4 group-hover:translate-y-0 transition-transform duration-400"
                      data-ocid={`properties.view_button.${i + 1}`}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" /> View Details
                    </Button>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="font-semibold text-foreground truncate text-base group-hover:text-[#0A1F44] dark:group-hover:text-[#C9A961] transition-colors">
                    {p.title}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 text-[#C9A961]" />
                    {p.location.area}, {p.location.city}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono font-bold text-[#0A1F44] dark:text-foreground text-lg tabular-nums">
                      {formatCurrency(p.price)}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-xs font-medium border-border/60 bg-muted/30"
                    >
                      {p.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 pt-2 text-xs text-muted-foreground border-t border-border/40">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />{" "}
                      {Math.floor(Math.random() * 500 + 50)} views
                    </span>
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3" />{" "}
                      {p.area.toLocaleString()} sqft
                    </span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 h-9 text-xs rounded-xl border-border/60 hover:bg-[#0A1F44] hover:text-white hover:border-[#0A1F44] transition-all duration-200"
                      data-ocid={`properties.edit_button.${i + 1}`}
                    >
                      <Edit className="w-3 h-3 mr-1.5" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 w-9 p-0 rounded-xl hover:bg-destructive/10 transition-colors"
                      data-ocid={`properties.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Premium Add Property Sheet ─────────────────────────── */}
      <Sheet
        open={sheetOpen}
        onOpenChange={(o) => {
          setSheetOpen(o);
          if (!o) {
            setStep(0);
            reset();
          }
        }}
      >
        <SheetContent
          className="w-full sm:max-w-lg overflow-y-auto border-l border-border/60"
          data-ocid="properties.add_sheet"
        >
          <SheetHeader className="pb-4 border-b border-border/50">
            <SheetTitle className="font-display text-xl font-bold">
              Add New Property
            </SheetTitle>
            <p className="text-sm text-muted-foreground">
              Fill in the details to list your property
            </p>
          </SheetHeader>

          {/* Premium Step indicator */}
          <div className="mt-6 mb-8">
            <div className="flex items-center gap-2">
              {STEPS.map((s, idx) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all duration-300 shadow-sm",
                        idx < step
                          ? "bg-[#00875A] text-white shadow-[#00875A]/20"
                          : idx === step
                            ? "bg-[#0A1F44] text-white shadow-[#0A1F44]/20 ring-2 ring-[#C9A961]/30"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {idx < step ? "✓" : idx + 1}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-semibold uppercase tracking-wider",
                        idx === step
                          ? "text-[#0A1F44] dark:text-[#C9A961]"
                          : "text-muted-foreground",
                      )}
                    >
                      {s}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={cn(
                        "h-0.5 flex-1 rounded-full transition-all duration-500",
                        idx < step ? "bg-[#00875A]" : "bg-muted",
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {step === 0 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold">
                    Property Title *
                  </Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="e.g. 3BHK Apartment in Alkapuri"
                    className="rounded-xl h-11 border-border/60 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50"
                    data-ocid="properties.title_input"
                  />
                  {errors.title && (
                    <p
                      className="text-xs text-destructive font-medium"
                      data-ocid="properties.title_field_error"
                    >
                      {errors.title.message}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Type *</Label>
                    <Select onValueChange={(v) => setValue("type", v)}>
                      <SelectTrigger
                        className="rounded-xl h-11 border-border/60"
                        data-ocid="properties.type_select"
                      >
                        <SelectValue placeholder="Select type" />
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
                    {errors.type && (
                      <p className="text-xs text-destructive font-medium">
                        {errors.type.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">
                      Transaction *
                    </Label>
                    <Select onValueChange={(v) => setValue("transaction", v)}>
                      <SelectTrigger
                        className="rounded-xl h-11 border-border/60"
                        data-ocid="properties.transaction_select"
                      >
                        <SelectValue placeholder="Buy / Rent" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Buy">Buy</SelectItem>
                        <SelectItem value="Rent">Rent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-sm font-semibold">
                      Price (₹) *
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      {...register("price")}
                      placeholder="8500000"
                      className="rounded-xl h-11 border-border/60 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50"
                      data-ocid="properties.price_input"
                    />
                    {errors.price && (
                      <p
                        className="text-xs text-destructive font-medium"
                        data-ocid="properties.price_field_error"
                      >
                        {errors.price.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="area" className="text-sm font-semibold">
                      Area (sqft) *
                    </Label>
                    <Input
                      id="area"
                      type="number"
                      {...register("area")}
                      placeholder="1450"
                      className="rounded-xl h-11 border-border/60 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50"
                      data-ocid="properties.area_input"
                    />
                    {errors.area && (
                      <p className="text-xs text-destructive font-medium">
                        {errors.area.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white font-semibold h-11 px-6 shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 hover:-translate-y-0.5 transition-all duration-300"
                    data-ocid="properties.next_step_button"
                  >
                    Next Step{" "}
                    <ChevronDown className="w-4 h-4 ml-1 rotate-[-90deg]" />
                  </Button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="space-y-2">
                  <Label
                    htmlFor="location_area"
                    className="text-sm font-semibold"
                  >
                    Area / Locality *
                  </Label>
                  <Input
                    id="location_area"
                    {...register("location_area")}
                    placeholder="e.g. Alkapuri"
                    className="rounded-xl h-11 border-border/60 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50"
                    data-ocid="properties.location_input"
                  />
                  {errors.location_area && (
                    <p
                      className="text-xs text-destructive font-medium"
                      data-ocid="properties.location_field_error"
                    >
                      {errors.location_area.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="description"
                    className="text-sm font-semibold"
                  >
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe the property..."
                    rows={4}
                    className="rounded-xl border-border/60 focus-visible:ring-[#C9A961]/30 focus-visible:border-[#C9A961]/50 resize-none"
                    data-ocid="properties.description_textarea"
                  />
                </div>
                <div className="flex justify-between pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(0)}
                    className="rounded-xl h-11 px-5 border-border/60 hover:bg-muted"
                    data-ocid="properties.prev_step_button"
                  >
                    <ChevronDown className="w-4 h-4 mr-1 rotate-90" /> Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white font-semibold h-11 px-6 shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 hover:-translate-y-0.5 transition-all duration-300"
                    data-ocid="properties.next_step_button_2"
                  >
                    Next Step{" "}
                    <ChevronDown className="w-4 h-4 ml-1 rotate-[-90deg]" />
                  </Button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Status *</Label>
                  <Select
                    onValueChange={(v) => setValue("status", v)}
                    defaultValue="Draft"
                  >
                    <SelectTrigger
                      className="rounded-xl h-11 border-border/60"
                      data-ocid="properties.status_select_form"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {["Active", "Pending", "Draft", "Archived"].map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.status && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.status.message}
                    </p>
                  )}
                </div>
                <div className="flex justify-between pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="rounded-xl h-11 px-5 border-border/60 hover:bg-muted"
                    data-ocid="properties.prev_step_button_2"
                  >
                    <ChevronDown className="w-4 h-4 mr-1 rotate-90" /> Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="bg-gradient-to-r from-[#C9A961] via-[#D4B978] to-[#C9A961] hover:from-[#b8973f] hover:via-[#c9a961] hover:to-[#b8973f] text-white font-semibold rounded-xl h-11 px-6 shadow-lg shadow-[#C9A961]/25 hover:shadow-xl hover:shadow-[#C9A961]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                    data-ocid="properties.submit_button"
                  >
                    {mutation.isPending ? "Saving..." : "Add Property"}
                  </Button>
                </div>
              </>
            )}
          </form>
        </SheetContent>
      </Sheet>
    </DashboardLayout>
  );
}

import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { getDeals, updateDealStage } from "@/services/api";
import type { Deal, DealStage } from "@/types";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Filter,
  GripVertical,
  Handshake,
  Plus,
  TrendingUp,
  User,
} from "lucide-react";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const STAGES: DealStage[] = [
  "Lead",
  "Interested",
  "Site Visit",
  "Negotiation",
  "Token Paid",
  "Closed",
];

// ─── Stage Visual System ────────────────────────────────────────────────────

interface StageMeta {
  accent: string;
  accentLight: string;
  accentDark: string;
  bgTint: string;
  borderTint: string;
  icon: typeof User;
}

const STAGE_META: Record<DealStage, StageMeta> = {
  Lead: {
    accent: "#64748B",
    accentLight: "#F1F5F9",
    accentDark: "#475569",
    bgTint: "bg-slate-50/50 dark:bg-slate-900/20",
    borderTint: "border-slate-200 dark:border-slate-700",
    icon: User,
  },
  Interested: {
    accent: "#3B82F6",
    accentLight: "#EFF6FF",
    accentDark: "#2563EB",
    bgTint: "bg-blue-50/50 dark:bg-blue-900/20",
    borderTint: "border-blue-200 dark:border-blue-800",
    icon: TrendingUp,
  },
  "Site Visit": {
    accent: "#F59E0B",
    accentLight: "#FFFBEB",
    accentDark: "#D97706",
    bgTint: "bg-amber-50/50 dark:bg-amber-900/20",
    borderTint: "border-amber-200 dark:border-amber-800",
    icon: CalendarDays,
  },
  Negotiation: {
    accent: "#F97316",
    accentLight: "#FFF7ED",
    accentDark: "#EA580C",
    bgTint: "bg-orange-50/50 dark:bg-orange-900/20",
    borderTint: "border-orange-200 dark:border-orange-800",
    icon: Handshake,
  },
  "Token Paid": {
    accent: "#10B981",
    accentLight: "#ECFDF5",
    accentDark: "#059669",
    bgTint: "bg-emerald-50/50 dark:bg-emerald-900/20",
    borderTint: "border-emerald-200 dark:border-emerald-800",
    icon: TrendingUp,
  },
  Closed: {
    accent: "#00875A",
    accentLight: "#D1FAE5",
    accentDark: "#047857",
    bgTint: "bg-[#00875A]/5 dark:bg-[#00875A]/15",
    borderTint: "border-[#00875A]/20 dark:border-[#00875A]/30",
    icon: Handshake,
  },
};

const formatCurrency = (n: number) =>
  n >= 10000000
    ? `₹${(n / 10000000).toFixed(1)}Cr`
    : n >= 100000
      ? `₹${(n / 100000).toFixed(0)}L`
      : `₹${n.toLocaleString("en-IN")}`;

const addDealSchema = z.object({
  clientName: z.string().min(2, "Client name required"),
  propertyName: z.string().min(2, "Property name required"),
  propertyPrice: z.coerce.number().positive("Price required"),
});
type AddDealForm = {
  clientName: string;
  propertyName: string;
  propertyPrice: number;
};

// ─── Days In Stage Color ─────────────────────────────────────────────────────

function getDaysColor(days: number): {
  bg: string;
  text: string;
  border: string;
} {
  if (days < 7) {
    return {
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      text: "text-emerald-700 dark:text-emerald-400",
      border: "border-emerald-200 dark:border-emerald-800",
    };
  }
  if (days <= 14) {
    return {
      bg: "bg-amber-50 dark:bg-amber-900/20",
      text: "text-amber-700 dark:text-amber-400",
      border: "border-amber-200 dark:border-amber-800",
    };
  }
  return {
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-200 dark:border-red-800",
  };
}

// ─── Skeleton Card ───────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl p-4 border border-border/60 mb-3 skeleton-shimmer">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-muted" />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 bg-muted rounded-md w-3/4" />
          <div className="h-3 bg-muted rounded-md w-1/2" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="h-5 bg-muted rounded-md w-20" />
        <div className="h-5 bg-muted rounded-full w-12" />
      </div>
    </div>
  );
}

// ─── Sortable Deal Card ───────────────────────────────────────────────────────

function DealCard({ deal, index }: { deal: Deal; index: number }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const initials = deal.clientName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const daysStyle = getDaysColor(deal.daysInStage);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-card rounded-2xl p-4 border border-border/60",
        "shadow-card hover:shadow-elevated hover:border-border",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 active:translate-y-0",
        "mb-3 cursor-grab active:cursor-grabbing select-none",
        isDragging &&
          "opacity-40 scale-105 rotate-1 shadow-premium ring-2 ring-[#C9A961]/30",
      )}
      data-ocid={`deals.card.${index + 1}`}
      {...attributes}
      {...listeners}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-4 right-4 h-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ backgroundColor: STAGE_META[deal.stage].accent }}
      />

      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold font-display transition-transform duration-300 group-hover:scale-105"
          style={{ backgroundColor: STAGE_META[deal.stage].accent }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-foreground truncate font-display">
            {deal.clientName}
          </div>
          <div className="text-xs text-muted-foreground truncate mt-0.5 leading-relaxed">
            {deal.propertyName}
          </div>
        </div>
        <GripVertical className="w-4 h-4 text-muted-foreground/40 flex-shrink-0 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      </div>

      {/* Price + Days */}
      <div className="mt-3.5 flex items-center justify-between">
        <span className="font-mono font-bold text-[#0A1F44] dark:text-[#C9A961] text-base tabular-nums tracking-tight">
          {formatCurrency(deal.propertyPrice)}
        </span>
        <span
          className={cn(
            "text-[11px] font-medium px-2 py-0.5 rounded-full border",
            daysStyle.bg,
            daysStyle.text,
            daysStyle.border,
          )}
        >
          {deal.daysInStage}d
        </span>
      </div>

      {/* Tags */}
      {deal.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {deal.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-muted/80 text-muted-foreground border border-border/40"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Drag Overlay Card ───────────────────────────────────────────────────────

function DragOverlayCard({ deal }: { deal: Deal }) {
  const initials = deal.clientName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const daysStyle = getDaysColor(deal.daysInStage);

  return (
    <div
      className="bg-card rounded-2xl p-4 border-2 border-[#C9A961]/40 shadow-premium w-[264px] rotate-2 scale-105"
      style={{ cursor: "grabbing" }}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold font-display"
          style={{ backgroundColor: STAGE_META[deal.stage].accent }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-foreground truncate font-display">
            {deal.clientName}
          </div>
          <div className="text-xs text-muted-foreground truncate mt-0.5">
            {deal.propertyName}
          </div>
        </div>
      </div>
      <div className="mt-3.5 flex items-center justify-between">
        <span className="font-mono font-bold text-[#0A1F44] dark:text-[#C9A961] text-base tabular-nums">
          {formatCurrency(deal.propertyPrice)}
        </span>
        <span
          className={cn(
            "text-[11px] font-medium px-2 py-0.5 rounded-full border",
            daysStyle.bg,
            daysStyle.text,
            daysStyle.border,
          )}
        >
          {deal.daysInStage}d
        </span>
      </div>
    </div>
  );
}

// ─── Column ───────────────────────────────────────────────────────────────────

function KanbanColumn({
  stage,
  deals,
  isOver,
  onAddDeal,
  isLoading,
}: {
  stage: DealStage;
  deals: Deal[];
  isOver: boolean;
  onAddDeal: (stage: DealStage) => void;
  isLoading: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: stage });
  const meta = STAGE_META[stage];
  const StageIcon = meta.icon;

  const totalValue = deals.reduce((sum, d) => sum + d.propertyPrice, 0);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col rounded-2xl border min-w-[280px] w-[280px] transition-all duration-300",
        "bg-gradient-to-b from-muted/20 to-muted/5 dark:from-muted/10 dark:to-transparent",
        isOver
          ? "border-[#C9A961] border-dashed bg-[#C9A961]/5 dark:bg-[#C9A961]/10 shadow-premium scale-[1.01]"
          : "border-border/60",
      )}
      data-ocid={`deals.column.${stage.toLowerCase().replace(/\s+/g, "_")}`}
    >
      {/* Column Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: meta.accentLight,
                color: meta.accent,
              }}
            >
              <StageIcon className="w-4 h-4" />
            </div>
            <span className="font-display font-semibold text-sm text-foreground tracking-tight">
              {stage}
            </span>
          </div>
          <span
            className="min-w-[24px] h-6 px-2 rounded-full text-white text-xs font-bold font-display flex items-center justify-center"
            style={{ backgroundColor: meta.accent }}
          >
            {deals.length}
          </span>
        </div>
        {totalValue > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
              Value
            </span>
            <span className="text-xs font-mono font-semibold text-[#C9A961] tabular-nums">
              {formatCurrency(totalValue)}
            </span>
          </div>
        )}
      </div>

      {/* Cards Area */}
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-300px)] px-3 pb-2 custom-scrollbar">
        {isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <SortableContext
            items={deals.map((d) => d.id)}
            strategy={verticalListSortingStrategy}
          >
            {deals.map((deal, i) => (
              <DealCard key={deal.id} deal={deal} index={i} />
            ))}
          </SortableContext>
        )}

        {/* Empty State */}
        {!isLoading && deals.length === 0 && (
          <div
            className="py-10 px-4 text-center"
            data-ocid={`deals.column_empty.${stage.toLowerCase().replace(/\s+/g, "_")}`}
          >
            <div
              className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
              style={{
                backgroundColor: meta.accentLight,
                color: meta.accent,
              }}
            >
              <StageIcon className="w-5 h-5 opacity-50" />
            </div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              No deals in {stage}
            </p>
            <p className="text-xs text-muted-foreground/60 mb-3">
              Add a deal to get started
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onAddDeal(stage)}
              className="h-8 text-xs font-medium hover:bg-[#C9A961]/10 hover:text-[#C9A961]"
              data-ocid={`deals.empty_add_button.${stage.toLowerCase().replace(/\s+/g, "_")}`}
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Deal
            </Button>
          </div>
        )}
      </div>

      {/* Add Deal Button */}
      {!isLoading && deals.length > 0 && (
        <div className="px-3 pb-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onAddDeal(stage)}
            className={cn(
              "w-full h-9 text-xs font-medium rounded-xl",
              "border border-dashed border-border/80 hover:border-solid hover:border-[#C9A961]/40",
              "text-muted-foreground hover:text-[#C9A961] hover:bg-[#C9A961]/5",
              "transition-all duration-200",
            )}
            data-ocid={`deals.add_button.${stage.toLowerCase().replace(/\s+/g, "_")}`}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Deal
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── Board Header ─────────────────────────────────────────────────────────────

function BoardHeader({
  totalDeals,
  totalValue,
}: { totalDeals: number; totalValue: number }) {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground tracking-tight">
              Deals Pipeline
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#0A1F44] text-white text-xs font-bold font-display">
              {totalDeals}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Track and manage your deals across all stages
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Pipeline Value */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/60 shadow-card">
            <TrendingUp className="w-4 h-4 text-[#C9A961]" />
            <div>
              <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Pipeline Value
              </div>
              <div className="text-lg font-mono font-bold text-[#0A1F44] dark:text-[#C9A961] tabular-nums leading-none">
                {formatCurrency(totalValue)}
              </div>
            </div>
          </div>

          {/* Filter Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 px-4 rounded-xl border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/50"
            data-ocid="deals.filter_button"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function DealsPage() {
  const queryClient = useQueryClient();
  const [localDeals, setLocalDeals] = useState<Deal[] | null>(null);
  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<DealStage | null>(null);
  const [addDialogStage, setAddDialogStage] = useState<DealStage | null>(null);

  const { data: fetchedDeals = [], isLoading } = useQuery<Deal[]>({
    queryKey: ["deals"],
    // 🔌 BACKEND HOOK: Replace with actual API
    queryFn: getDeals,
  });

  const deals = localDeals ?? fetchedDeals;

  const stageMutation = useMutation({
    // 🔌 BACKEND HOOK: updateDealStage()
    mutationFn: ({ dealId, stage }: { dealId: string; stage: DealStage }) =>
      updateDealStage(dealId, stage),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["deals"] }),
    onError: () => toast.error("Failed to update deal stage"),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const dealsByStage = useCallback(
    (stage: DealStage) => deals.filter((d) => d.stage === stage),
    [deals],
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveDealId(String(event.active.id));
  }

  function handleDragOver(event: { over: { id: string | number } | null }) {
    const overId = String(event.over?.id ?? "") as DealStage;
    setOverColumn(
      (STAGES.includes(overId) ? overId : null) as DealStage | null,
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDealId(null);
    setOverColumn(null);
    const { active, over } = event;
    if (!over) return;
    const draggedId = String(active.id);
    const overId = String(over.id);
    const targetStage = STAGES.includes(overId as DealStage)
      ? (overId as DealStage)
      : deals.find((d) => d.id === overId)?.stage;
    if (!targetStage) return;
    const dragged = deals.find((d) => d.id === draggedId);
    if (!dragged || dragged.stage === targetStage) return;
    // Optimistic update
    setLocalDeals(
      deals.map((d) =>
        d.id === draggedId ? { ...d, stage: targetStage, daysInStage: 0 } : d,
      ),
    );
    stageMutation.mutate({ dealId: draggedId, stage: targetStage });
  }

  // Add Deal Dialog
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<AddDealForm>({ resolver: zodResolver(addDealSchema) as any });

  const addDealMutation = useMutation({
    mutationFn: async (data: AddDealForm & { stage: DealStage }) => {
      // 🔌 BACKEND HOOK: createDeal()
      const newDeal: Deal = {
        id: `deal-${Date.now()}`,
        clientId: `client-${Date.now()}`,
        clientName: data.clientName,
        propertyId: `prop-${Date.now()}`,
        propertyName: data.propertyName,
        propertyPrice: data.propertyPrice,
        stage: data.stage,
        daysInStage: 0,
        tags: [],
        assignedTo: "broker-001",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return newDeal;
    },
    onSuccess: (newDeal) => {
      setLocalDeals((prev) => [...(prev ?? fetchedDeals), newDeal]);
      toast.success("Deal added");
      setAddDialogStage(null);
      resetForm();
    },
    onError: () => toast.error("Failed to add deal"),
  });

  const onAddDealSubmit = (data: AddDealForm) => {
    if (!addDialogStage) return;
    addDealMutation.mutate({ ...data, stage: addDialogStage });
  };

  const activeDeal = deals.find((d) => d.id === activeDealId);

  const totalValue = deals.reduce((sum, d) => sum + d.propertyPrice, 0);

  return (
    <DashboardLayout>
      <div data-ocid="deals.page" className="min-h-0">
        <BoardHeader totalDeals={deals.length} totalValue={totalValue} />

        {isLoading && deals.length === 0 ? (
          <div
            className="flex gap-4 overflow-x-auto pb-6"
            data-ocid="deals.loading_state"
          >
            {STAGES.map((s) => (
              <div
                key={s}
                className="min-w-[280px] w-[280px] rounded-2xl border border-border/60 bg-gradient-to-b from-muted/20 to-muted/5 p-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-muted skeleton-shimmer" />
                    <div className="h-4 w-20 bg-muted rounded-md skeleton-shimmer" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-muted skeleton-shimmer" />
                </div>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ))}
          </div>
        ) : deals.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0A1F44]/5 via-[#0A1F44]/10 to-[#C9A961]/10 border border-[#0A1F44]/10 dark:from-[#0A1F44]/30 dark:via-[#0A1F44]/20 dark:to-[#C9A961]/20 dark:border-[#C9A961]/10 flex items-center justify-center mb-5">
              <Handshake
                className="w-10 h-10 text-[#0A1F44]/40 dark:text-[#C9A961]/50"
                strokeWidth={1.5}
              />
            </div>
            <h3 className="font-display font-bold text-xl text-foreground mb-2">
              No deals yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm text-center mb-6">
              Start a deal by converting a lead or clicking Add Deal in any
              column.
            </p>
            <Button
              onClick={() => {
                setAddDialogStage("Lead");
                resetForm();
              }}
              className="bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75] text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30 hover:-translate-y-0.5 active:translate-y-0 h-10 px-6 rounded-xl font-semibold"
              data-ocid="deals.empty_add_button"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Your First Deal
            </Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4 overflow-x-auto pb-6 custom-scrollbar">
              {STAGES.map((stage) => (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  deals={dealsByStage(stage)}
                  isOver={overColumn === stage}
                  isLoading={isLoading}
                  onAddDeal={(s) => {
                    setAddDialogStage(s);
                    resetForm();
                  }}
                />
              ))}
            </div>

            <DragOverlay dropAnimation={null}>
              {activeDeal ? <DragOverlayCard deal={activeDeal} /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      {/* Add Deal Dialog */}
      <Dialog
        open={!!addDialogStage}
        onOpenChange={(o) => {
          if (!o) {
            setAddDialogStage(null);
            resetForm();
          }
        }}
      >
        <DialogContent
          className="sm:max-w-md rounded-2xl"
          data-ocid="deals.add_dialog"
        >
          <DialogHeader className="pb-2">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: addDialogStage
                    ? STAGE_META[addDialogStage].accentLight
                    : "#F1F5F9",
                  color: addDialogStage
                    ? STAGE_META[addDialogStage].accent
                    : "#64748B",
                }}
              >
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="font-display text-lg">
                  Add Deal
                </DialogTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {addDialogStage && `Adding to ${addDialogStage} stage`}
                </p>
              </div>
            </div>
          </DialogHeader>
          <form
            onSubmit={handleSubmit(onAddDealSubmit)}
            className="space-y-4 mt-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="clientName" className="text-sm font-medium">
                Client Name *
              </Label>
              <Input
                id="clientName"
                {...register("clientName")}
                placeholder="e.g. Rahul Mehta"
                className="h-11 rounded-xl border-border/60 focus:border-[#C9A961]/50 focus:ring-[#C9A961]/20"
                data-ocid="deals.client_name_input"
              />
              {errors.clientName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="deals.client_name_field_error"
                >
                  {errors.clientName.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="propertyName" className="text-sm font-medium">
                Property *
              </Label>
              <Input
                id="propertyName"
                {...register("propertyName")}
                placeholder="e.g. 3BHK in Alkapuri"
                className="h-11 rounded-xl border-border/60 focus:border-[#C9A961]/50 focus:ring-[#C9A961]/20"
                data-ocid="deals.property_name_input"
              />
              {errors.propertyName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="deals.property_name_field_error"
                >
                  {errors.propertyName.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="propertyPrice" className="text-sm font-medium">
                Price (₹) *
              </Label>
              <Input
                id="propertyPrice"
                type="number"
                {...register("propertyPrice")}
                placeholder="8500000"
                className="h-11 rounded-xl border-border/60 focus:border-[#C9A961]/50 focus:ring-[#C9A961]/20 font-mono"
                data-ocid="deals.price_input"
              />
              {errors.propertyPrice && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="deals.price_field_error"
                >
                  {errors.propertyPrice.message}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAddDialogStage(null);
                  resetForm();
                }}
                className="h-10 px-5 rounded-xl border-border/60"
                data-ocid="deals.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addDealMutation.isPending}
                className="h-10 px-6 rounded-xl bg-gradient-to-r from-[#C9A961] to-[#D4B978] hover:from-[#b8973f] hover:to-[#C9A961] text-white font-semibold shadow-lg shadow-[#C9A961]/20 hover:shadow-xl hover:shadow-[#C9A961]/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                data-ocid="deals.submit_button"
              >
                {addDealMutation.isPending ? "Adding..." : "Add Deal"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

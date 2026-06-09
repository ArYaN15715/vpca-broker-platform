import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getVisits, scheduleVisit } from "@/services/api";
import type { Visit, VisitStatus } from "@/types";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isToday,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import {
  CalendarDays,
  CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ListIcon,
  MapPin,
  Phone,
  PlusIcon,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const STATUS_PILL: Record<VisitStatus, string> = {
  Scheduled: "bg-blue-100 text-blue-700",
  Confirmed: "bg-emerald-100 text-emerald-700",
  Completed: "bg-muted text-muted-foreground",
  Cancelled: "bg-red-100 text-red-600",
};

const STATUS_STEPPER: VisitStatus[] = [
  "Scheduled",
  "Confirmed",
  "Completed",
  "Cancelled",
];

function StatusStepper({ status }: { status: VisitStatus }) {
  const idx = STATUS_STEPPER.indexOf(status);
  return (
    <div className="flex items-center gap-1">
      {STATUS_STEPPER.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <div
            className={`w-2 h-2 rounded-full ${
              i <= idx ? "bg-[#C9A961]" : "bg-border"
            }`}
          />
          {i < STATUS_STEPPER.length - 1 && (
            <div
              className={`w-3 h-px ${i < idx ? "bg-[#C9A961]" : "bg-border"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl border border-border p-4 space-y-3 animate-pulse">
      <div className="h-4 bg-muted rounded w-1/3" />
      <div className="h-3 bg-muted rounded w-2/3" />
      <div className="h-3 bg-muted rounded w-1/2" />
    </div>
  );
}

export default function VisitsPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    propertyName: "",
    date: "",
    time: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<VisitStatus | "All">("All");

  useEffect(() => {
    // 🔌 BACKEND HOOK: Replace with actual API — GET /api/visits
    getVisits().then((data) => {
      setVisits(data);
      setLoading(false);
    });
  }, []);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });
  const firstDayOfWeek = startOfMonth(currentMonth).getDay();

  const visitsOnDay = (day: Date) =>
    visits.filter((v) => isSameDay(parseISO(v.scheduledAt), day));
  const selectedVisits = selectedDay ? visitsOnDay(selectedDay) : [];

  const filteredVisits = useMemo(() => {
    let result = visits;
    if (statusFilter !== "All") {
      result = result.filter((v) => v.status === statusFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (v) =>
          v.clientName.toLowerCase().includes(q) ||
          v.propertyName.toLowerCase().includes(q),
      );
    }
    return result;
  }, [visits, statusFilter, searchQuery]);

  async function handleSchedule() {
    setSubmitting(true);
    try {
      // 🔌 BACKEND HOOK: Replace with actual API — POST /api/visits
      const newVisit = await scheduleVisit({
        clientName: formData.clientName,
        propertyName: formData.propertyName,
        scheduledAt:
          formData.date && formData.time
            ? `${formData.date}T${formData.time}:00Z`
            : new Date().toISOString(),
        notes: formData.notes,
      });
      setVisits((v) => [...v, newVisit]);
      setScheduleOpen(false);
      setFormData({
        clientName: "",
        propertyName: "",
        date: "",
        time: "",
        notes: "",
      });
      toast.success("Visit scheduled!");
    } finally {
      setSubmitting(false);
    }
  }

  const todayStats = useMemo(() => {
    const today = new Date();
    const todayVisits = visits.filter((v) =>
      isSameDay(parseISO(v.scheduledAt), today),
    );
    return {
      total: todayVisits.length,
      confirmed: todayVisits.filter((v) => v.status === "Confirmed").length,
      completed: todayVisits.filter((v) => v.status === "Completed").length,
    };
  }, [visits]);

  return (
    <DashboardLayout>
      <div className="space-y-6" data-ocid="visits.page">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground tracking-tight">
              Site Visits
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {todayStats.total > 0
                ? `${todayStats.total} visit${todayStats.total > 1 ? "s" : ""} today · ${todayStats.confirmed} confirmed`
                : "No visits scheduled for today"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex rounded-xl border border-border bg-card p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setView("calendar")}
                className={`relative px-3 py-1.5 text-sm flex items-center gap-1.5 rounded-lg transition-colors ${
                  view === "calendar"
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid="visits.calendar_tab"
              >
                {view === "calendar" && (
                  <motion.div
                    layoutId="visits_view_tab"
                    className="absolute inset-0 bg-[#0A1F44] rounded-lg"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" /> Calendar
                </span>
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={`relative px-3 py-1.5 text-sm flex items-center gap-1.5 rounded-lg transition-colors ${
                  view === "list"
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid="visits.list_tab"
              >
                {view === "list" && (
                  <motion.div
                    layoutId="visits_view_tab"
                    className="absolute inset-0 bg-[#0A1F44] rounded-lg"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <ListIcon className="w-4 h-4" /> List
                </span>
              </button>
            </div>
            <Button
              onClick={() => setScheduleOpen(true)}
              size="sm"
              className="bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3566] text-white shadow-elevated hover:shadow-premium transition-all duration-300 rounded-xl"
              data-ocid="visits.schedule_button"
            >
              <PlusIcon className="w-4 h-4 mr-1.5" /> Schedule Visit
            </Button>
          </div>
        </motion.div>

        {loading ? (
          <div className="space-y-4" data-ocid="visits.loading_state">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                <SkeletonCard />
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: 35 }).map((_, i) => (
                    <div
                      key={`cal-skel-${String(i)}`}
                      className="h-14 bg-muted rounded-lg animate-pulse"
                    />
                  ))}
                </div>
              </div>
              <SkeletonCard />
            </div>
          </div>
        ) : view === "calendar" ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-5"
          >
            {/* Calendar grid */}
            <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-card overflow-hidden">
              <div className="p-5 border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-display font-semibold text-foreground">
                      {format(currentMonth, "MMMM yyyy")}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {visits.length} total visits this month
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentMonth(subMonths(currentMonth, 1))
                      }
                      className="p-2 rounded-xl hover:bg-muted transition-colors"
                      data-ocid="visits.prev_month"
                    >
                      <ChevronLeft className="w-5 h-5 text-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentMonth(new Date())}
                      className="px-3 py-1.5 text-xs font-medium text-[#0A1F44] hover:bg-[#0A1F44]/5 rounded-lg transition-colors"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentMonth(addMonths(currentMonth, 1))
                      }
                      className="p-2 rounded-xl hover:bg-muted transition-colors"
                      data-ocid="visits.next_month"
                    >
                      <ChevronRight className="w-5 h-5 text-foreground" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-7 mb-3">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <div
                        key={d}
                        className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider py-2"
                      >
                        {d}
                      </div>
                    ),
                  )}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div /* biome-ignore lint/suspicious/noArrayIndexKey: empty calendar spacer */
                      key={`empty-${i}`}
                    />
                  ))}
                  {days.map((day) => {
                    const dayVisits = visitsOnDay(day);
                    const isSelected = selectedDay
                      ? isSameDay(day, selectedDay)
                      : false;
                    const dayIsToday = isToday(day);
                    return (
                      <motion.button
                        key={day.toISOString()}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() =>
                          setSelectedDay(
                            isSameDay(day, selectedDay ?? new Date(0))
                              ? null
                              : day,
                          )
                        }
                        className={`relative min-h-[64px] sm:min-h-[72px] rounded-xl p-1.5 text-sm text-left flex flex-col transition-all duration-200 ${
                          isSelected
                            ? "bg-[#0A1F44] text-white shadow-elevated"
                            : dayIsToday
                              ? "bg-[#C9A961]/10 border border-[#C9A961]/30 hover:bg-[#C9A961]/20"
                              : "hover:bg-muted/60 border border-transparent"
                        }`}
                      >
                        <span
                          className={`text-xs font-semibold ${
                            isSelected
                              ? "text-white"
                              : dayIsToday
                                ? "text-[#C9A961]"
                                : "text-foreground"
                          }`}
                        >
                          {format(day, "d")}
                        </span>
                        <div className="flex-1 flex flex-col gap-0.5 mt-1">
                          {dayVisits.slice(0, 2).map((v) => (
                            <span
                              key={v.id}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-medium truncate w-full ${
                                isSelected
                                  ? "bg-white/20 text-white"
                                  : STATUS_PILL[v.status as VisitStatus]
                              }`}
                            >
                              {v.clientName.split(" ")[0]}
                            </span>
                          ))}
                        </div>
                        {dayVisits.length > 2 && (
                          <span
                            className={`text-[10px] font-medium ${
                              isSelected
                                ? "text-white/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            +{dayVisits.length - 2} more
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Day detail */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDay ? selectedDay.toISOString() : "empty"}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
              >
                <div className="p-5 border-b border-border">
                  {selectedDay ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-display font-semibold text-foreground">
                          {format(selectedDay, "EEEE")}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {format(selectedDay, "MMMM d, yyyy")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDay(null)}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                      >
                        <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-display font-semibold text-foreground">
                        Day Details
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Select a date to view visits
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  {selectedDay ? (
                    selectedVisits.length === 0 ? (
                      <EmptyState
                        icon={CalendarIcon}
                        title="No visits scheduled"
                        description="This day is free. Schedule a visit to fill it up."
                        actionLabel="Schedule Visit"
                        onAction={() => setScheduleOpen(true)}
                      />
                    ) : (
                      <div className="space-y-3">
                        {selectedVisits.map((v, i) => (
                          <motion.div
                            key={v.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                            className="group border border-border rounded-xl p-4 space-y-2.5 hover:border-[#C9A961]/30 hover:shadow-elevated transition-all duration-300 bg-background/50"
                            data-ocid={`visits.day_visit.${i + 1}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="font-semibold text-sm text-foreground block truncate">
                                  {v.clientName}
                                </span>
                                <p className="text-xs text-muted-foreground truncate">
                                  {v.propertyName}
                                </p>
                              </div>
                              <StatusBadge
                                status={v.status as VisitStatus}
                                size="sm"
                              />
                            </div>
                            <StatusStepper status={v.status as VisitStatus} />
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CalendarIcon className="w-3 h-3" />
                                {format(parseISO(v.scheduledAt), "h:mm a")}
                              </span>
                              {v.notes && (
                                <span className="line-clamp-1">{v.notes}</span>
                              )}
                            </div>
                            <div className="flex gap-2 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <a
                                href={`tel:${v.clientPhone}`}
                                className="flex items-center gap-1 text-xs font-medium text-[#0A1F44] hover:text-[#C9A961] transition-colors"
                              >
                                <Phone className="w-3 h-3" /> Call
                              </a>
                              <a
                                href={`https://maps.google.com/?q=${encodeURIComponent(v.propertyAddress)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 text-xs font-medium text-[#0A1F44] hover:text-[#C9A961] transition-colors"
                              >
                                <MapPin className="w-3 h-3" /> Directions
                              </a>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )
                  ) : (
                    <EmptyState
                      icon={CalendarIcon}
                      title="Select a day"
                      description="Click on any date in the calendar to see visit details."
                    />
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : (
          /* List view */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by client or property…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 rounded-xl"
                  data-ocid="visits.search_input"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as VisitStatus | "All")}
              >
                <SelectTrigger
                  className="w-[160px] rounded-xl"
                  data-ocid="visits.status_filter"
                >
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div
              className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
              data-ocid="visits.table"
            >
              {filteredVisits.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No visits found"
                  description={
                    searchQuery || statusFilter !== "All"
                      ? "Try adjusting your filters."
                      : "Schedule your first site visit to get started."
                  }
                  actionLabel="Schedule Visit"
                  onAction={() => setScheduleOpen(true)}
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-border bg-muted/30">
                      <tr>
                        {[
                          "Status",
                          "Date",
                          "Time",
                          "Client",
                          "Property",
                          "Actions",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredVisits.map((v, i) => (
                        <motion.tr
                          key={v.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.04 }}
                          className="group hover:bg-muted/40 transition-colors"
                          data-ocid={`visits.item.${i + 1}`}
                        >
                          <td className="px-4 py-3.5">
                            <StatusBadge
                              status={v.status as VisitStatus}
                              size="sm"
                            />
                          </td>
                          <td className="px-4 py-3.5 text-foreground font-medium">
                            {format(parseISO(v.scheduledAt), "MMM d, yyyy")}
                          </td>
                          <td className="px-4 py-3.5 text-foreground">
                            {format(parseISO(v.scheduledAt), "h:mm a")}
                          </td>
                          <td className="px-4 py-3.5">
                            <div>
                              <span className="font-semibold text-foreground block">
                                {v.clientName}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {v.clientPhone}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-muted-foreground truncate max-w-[200px]">
                            {v.propertyName}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                              <a
                                href={`tel:${v.clientPhone}`}
                                className="p-2 rounded-lg hover:bg-[#0A1F44]/5 transition-colors"
                                aria-label="Call"
                              >
                                <Phone className="w-4 h-4 text-[#0A1F44]" />
                              </a>
                              <a
                                href={`https://maps.google.com/?q=${encodeURIComponent(v.propertyAddress)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 rounded-lg hover:bg-[#0A1F44]/5 transition-colors"
                                aria-label="Directions"
                              >
                                <MapPin className="w-4 h-4 text-[#0A1F44]" />
                              </a>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Schedule Visit Dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent
          className="sm:max-w-lg rounded-2xl border-border shadow-premium"
          data-ocid="visits.dialog"
        >
          <DialogHeader className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#142C5C] flex items-center justify-center mb-2">
              <CalendarDays className="w-6 h-6 text-white" />
            </div>
            <DialogTitle className="text-xl font-display font-bold text-foreground">
              Schedule a Visit
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Book a new site visit with a client.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label
                htmlFor="v-client"
                className="text-sm font-medium text-foreground"
              >
                Client Name
              </Label>
              <Input
                id="v-client"
                value={formData.clientName}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, clientName: e.target.value }))
                }
                placeholder="e.g. Aryan Kapoor"
                className="mt-1.5 rounded-xl"
                data-ocid="visits.client_input"
              />
            </div>
            <div>
              <Label
                htmlFor="v-prop"
                className="text-sm font-medium text-foreground"
              >
                Property
              </Label>
              <Input
                id="v-prop"
                value={formData.propertyName}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, propertyName: e.target.value }))
                }
                placeholder="e.g. 3BHK Alkapuri Apartment"
                className="mt-1.5 rounded-xl"
                data-ocid="visits.property_input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label
                  htmlFor="v-date"
                  className="text-sm font-medium text-foreground"
                >
                  Date
                </Label>
                <Input
                  id="v-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, date: e.target.value }))
                  }
                  className="mt-1.5 rounded-xl"
                  data-ocid="visits.date_input"
                />
              </div>
              <div>
                <Label
                  htmlFor="v-time"
                  className="text-sm font-medium text-foreground"
                >
                  Time
                </Label>
                <Input
                  id="v-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, time: e.target.value }))
                  }
                  className="mt-1.5 rounded-xl"
                  data-ocid="visits.time_input"
                />
              </div>
            </div>
            <div>
              <Label
                htmlFor="v-notes"
                className="text-sm font-medium text-foreground"
              >
                Notes
              </Label>
              <Textarea
                id="v-notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Any specific instructions for the visit…"
                rows={3}
                className="mt-1.5 rounded-xl resize-none"
                data-ocid="visits.notes_textarea"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setScheduleOpen(false)}
              className="rounded-xl"
              data-ocid="visits.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSchedule}
              disabled={
                submitting || !formData.clientName || !formData.propertyName
              }
              className="bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3566] text-white rounded-xl shadow-elevated transition-all duration-300"
              data-ocid="visits.submit_button"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Scheduling…
                </span>
              ) : (
                "Schedule Visit"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

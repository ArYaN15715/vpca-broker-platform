import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getEvents } from "@/services/api";
import type { Event } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import {
  CalendarIcon,
  MapPinIcon,
  NewspaperIcon,
  UsersIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { EventCard } from "@/components/public/EventCard";

// ─── Types ───────────────────────────────────────────────────────────────────

type TabId = "upcoming" | "past" | "news" | "press";

interface NewsItem {
  id: string;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  gradient: string;
}

interface PressItem {
  id: string;
  publication: string;
  pubColor: string;
  headline: string;
  date: string;
}

// ─── Mock news/press data ─────────────────────────────────────────────────────

const NEWS_ITEMS: NewsItem[] = [
  {
    id: "n1",
    category: "Industry Update",
    date: "2026-05-28",
    title: "Vadodara Property Registrations Up 18% in Q1 2026",
    excerpt:
      "Driven by affordable housing demand and improved infrastructure, Q1 2026 shows strong momentum for Vadodara's real estate market.",
    gradient: "from-[#0A1F44] to-[#1a3a6e]",
  },
  {
    id: "n2",
    category: "VPCA News",
    date: "2026-05-12",
    title: "VPCA Launches Digital Broker Certification Program",
    excerpt:
      "A new 6-week online certification covering PropTech, digital marketing, and client management — open to all VPCA members.",
    gradient: "from-[#00875A] to-[#00a06b]",
  },
  {
    id: "n3",
    category: "Policy",
    date: "2026-04-20",
    title: "Gujarat RERA Simplifies Renewal Process for Brokers",
    excerpt:
      "New circular reduces documentation requirements and introduces online renewal portal, cutting processing time from 30 days to 7.",
    gradient: "from-[#C9A961] to-[#d4b96f]",
  },
  {
    id: "n4",
    category: "Market Insight",
    date: "2026-04-05",
    title: "Alkapuri and Gotri Emerge as Top Investment Zones",
    excerpt:
      "VPCA's quarterly market report highlights Alkapuri and Gotri as the highest-demand residential zones, with 23% and 19% price appreciation respectively.",
    gradient: "from-[#7C3AED] to-[#9954f7]",
  },
  {
    id: "n5",
    category: "VPCA News",
    date: "2026-03-18",
    title: "500th Member Milestone — VPCA Celebrates a Decade of Growth",
    excerpt:
      "VPCA welcomed its 500th verified broker member, marking a significant milestone in the association's journey to unify Vadodara's real estate community.",
    gradient: "from-[#0A1F44] to-[#00875A]",
  },
  {
    id: "n6",
    category: "Technology",
    date: "2026-03-02",
    title: "VPCA Members See 3x Lead Growth After CRM Adoption",
    excerpt:
      "A survey of 120 VPCA brokers reveals that those using the association's recommended CRM tools report three times more lead conversions within 90 days.",
    gradient: "from-[#DC2626] to-[#e84040]",
  },
];

const PRESS_ITEMS: PressItem[] = [
  {
    id: "p1",
    publication: "Times of India",
    pubColor: "#D0011B",
    headline: "VPCA Sets New Standards for Real Estate Transparency in Gujarat",
    date: "May 30, 2026",
  },
  {
    id: "p2",
    publication: "Economic Times",
    pubColor: "#004B87",
    headline:
      "How Vadodara Brokers Are Embracing PropTech to Serve Clients Better",
    date: "May 14, 2026",
  },
  {
    id: "p3",
    publication: "Gujarat Samachar",
    pubColor: "#E07B00",
    headline: "VPCA ની નવી પહેલ: ડિજિટલ ઇન્ફ્રાસ્ટ્રક્ચર વ્યાવસાયિક બ્રોકર્સ માટે",
    date: "May 5, 2026",
  },
  {
    id: "p4",
    publication: "Business Standard",
    pubColor: "#003366",
    headline:
      "Vadodara Sees 22% Rise in Commercial Real Estate Transactions in 2026",
    date: "April 22, 2026",
  },
  {
    id: "p5",
    publication: "DNA India",
    pubColor: "#00A550",
    headline:
      "VPCA's Blood Donation Drive Collects Record 280 Units in Single Day",
    date: "August 16, 2025",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function DateBlock({
  dateStr,
  large = false,
}: { dateStr: string; large?: boolean }) {
  const d = parseISO(dateStr);
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl bg-[#0A1F44] text-white ${
        large ? "w-20 h-20 gap-0" : "w-14 h-14 gap-0"
      }`}
    >
      <span
        className={`font-mono font-bold leading-none text-[#C9A961] ${
          large ? "text-3xl" : "text-2xl"
        }`}
      >
        {format(d, "d")}
      </span>
      <span
        className={`uppercase tracking-widest font-semibold text-white/80 ${
          large ? "text-xs" : "text-[10px]"
        }`}
      >
        {format(d, "MMM")}
      </span>
      {large && (
        <span className="text-[10px] text-white/60 tracking-wider">
          {format(d, "yyyy")}
        </span>
      )}
    </div>
  );
}

function CategoryBadge({ category }: { category: Event["category"] }) {
  const colors: Record<Event["category"], string> = {
    Meeting: "bg-[#0A1F44]/10 text-[#0A1F44]",
    Celebration: "bg-[#C9A961]/15 text-[#8a6e2f]",
    "Social Work": "bg-[#00875A]/10 text-[#00875A]",
    "Business Event": "bg-purple-100 text-purple-700",
    Training: "bg-blue-100 text-blue-700",
  };
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors[category]}`}
    >
      {category}
    </span>
  );
}

// ─── Registration Modal ────────────────────────────────────────────────────────

function RegisterModal({
  event,
  open,
  onClose,
}: {
  event: Event | null;
  open: boolean;
  onClose: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          onClose();
          setSubmitted(false);
        }
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-[#0A1F44]">
            {submitted ? "You're Registered! 🎉" : `Register — ${event?.title}`}
          </DialogTitle>
        </DialogHeader>
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8 space-y-3"
          >
            <div className="text-5xl">✅</div>
            <p className="text-[#64748B] text-sm">
              We'll send a confirmation to your email. See you there!
            </p>
            <Button
              onClick={() => {
                onClose();
                setSubmitted(false);
              }}
              className="w-full bg-[#0A1F44]"
            >
              Close
            </Button>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="register_form"
          >
            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                placeholder="Rajesh Patel"
                required
                data-ocid="register.name_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-phone">Phone Number</Label>
              <Input
                id="reg-phone"
                type="tel"
                placeholder="+91 98765 43210"
                required
                data-ocid="register.phone_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="rajesh@example.com"
                required
                data-ocid="register.email_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-attendance">Number of Attendees</Label>
              <Input
                id="reg-attendance"
                type="number"
                min={1}
                max={5}
                defaultValue={1}
                required
                data-ocid="register.attendance_input"
              />
            </div>
            {event && (
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-sm space-y-1">
                <p className="font-semibold text-[#0F172A]">{event.title}</p>
                <p className="text-[#64748B] flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {format(parseISO(event.date), "EEEE, MMMM d, yyyy")} ·{" "}
                  {event.time}
                </p>
                <p className="text-[#64748B] flex items-center gap-1.5">
                  <MapPinIcon className="w-3.5 h-3.5" />
                  {event.venue}
                </p>
                <p className="text-[#64748B] flex items-center gap-1.5">
                  <UsersIcon className="w-3.5 h-3.5" />
                  {event.maxCapacity - event.registrations} seats remaining
                </p>
              </div>
            )}
            <Button
              type="submit"
              className="w-full bg-[#0A1F44] hover:bg-[#142C5C]"
              data-ocid="register.submit_button"
            >
              Confirm Registration
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Tab content ──────────────────────────────────────────────────────────────

function UpcomingTab({ events }: { events: Event[] }) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const featured = events[0];
  const rest = events.slice(1);

  return (
    <>
      {/* Featured event */}
      {featured && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-2xl overflow-hidden mb-10 border border-[#E2E8F0] shadow-md"
          data-ocid="events.featured_card"
        >
          <div className="relative h-56 md:h-72 bg-gradient-to-br from-[#0A1F44] via-[#142C5C] to-[#00875A] flex items-end">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="relative p-6 md:p-8 w-full">
              <CategoryBadge category={featured.category} />
              <h2 className="mt-2 text-white font-display font-bold text-2xl md:text-3xl leading-snug">
                {featured.title}
              </h2>
            </div>
          </div>
          <div className="bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
            <DateBlock dateStr={featured.date} large />
            <div className="flex-1 min-w-0">
              <p className="text-[#64748B] text-sm leading-relaxed mb-3 line-clamp-2">
                {featured.description}
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-[#64748B]">
                <span className="flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4 text-[#0A1F44]" />
                  {featured.time}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPinIcon className="w-4 h-4 text-[#0A1F44]" />
                  {featured.venue}
                </span>
                <span className="flex items-center gap-1.5">
                  <UsersIcon className="w-4 h-4 text-[#0A1F44]" />
                  {featured.registrations}/{featured.maxCapacity} registered
                </span>
              </div>
            </div>
            <Button
              onClick={() => setSelectedEvent(featured)}
              className="bg-[#C9A961] hover:bg-[#b8964f] text-[#0A1F44] font-bold shrink-0"
              data-ocid="events.featured_register_button"
            >
              Register Now →
            </Button>
          </div>
        </motion.div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {rest.map((event, i) => (
          <EventCard key={event.id} event={event} index={i} />
        ))}
      </div>

      <RegisterModal
        event={selectedEvent}
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </>
  );
}

function PastEventsTab({ events }: { events: Event[] }) {
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const photos = events.map((e, i) => ({
    src: `https://placehold.co/800x${400 + i * 120}/0A1F44/FFFFFF?text=${encodeURIComponent(e.title)}`,
    alt: e.title,
  }));

  return (
    <>
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[72px] md:left-[88px] top-0 bottom-0 w-px bg-[#E2E8F0] hidden md:block" />
        <div className="space-y-8">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.4,
                delay: i * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex gap-4 md:gap-8 items-start"
              data-ocid={`events.past_item.${i + 1}`}
            >
              <div className="shrink-0 z-10">
                <DateBlock dateStr={event.date} large />
              </div>
              <div
                className="flex-1 bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden group"
                style={{ boxShadow: "0 1px 3px rgba(10,31,68,0.06)" }}
              >
                <button
                  type="button"
                  className="cursor-pointer overflow-hidden w-full text-left"
                  style={{ height: i % 2 === 0 ? "180px" : "140px" }}
                  onClick={() => setLightboxIndex(i)}
                  data-ocid={`events.past_photo.${i + 1}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full bg-gradient-to-br from-[#0A1F44] via-[#1a3a6e] to-[#00875A] flex items-center justify-center relative"
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        View Photos
                      </span>
                    </div>
                    <span className="text-white/30 text-lg font-display font-bold text-center px-4">
                      {event.title}
                    </span>
                  </motion.div>
                </button>
                <div className="p-4">
                  <div className="flex items-start gap-2 mb-2">
                    <CategoryBadge category={event.category} />
                  </div>
                  <h3 className="font-display font-bold text-[#0F172A] text-base mb-1">
                    {event.title}
                  </h3>
                  <p className="text-sm text-[#64748B] line-clamp-2">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-[#64748B]">
                    <MapPinIcon className="w-3.5 h-3.5" />
                    <span>{event.venue}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-[#64748B]">
                    <UsersIcon className="w-3.5 h-3.5" />
                    <span>{event.registrations} attended</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        slides={photos}
        index={lightboxIndex}
      />
    </>
  );
}

function NewsTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {NEWS_ITEMS.map((item, i) => (
        <motion.article
          key={item.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: i * 0.08,
            ease: [0.16, 1, 0.3, 1],
          }}
          whileHover={{
            y: -4,
            transition: { type: "spring", stiffness: 260, damping: 20 },
          }}
          className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden cursor-pointer"
          style={{ boxShadow: "0 1px 3px rgba(10,31,68,0.06)" }}
          data-ocid={`news.card.${i + 1}`}
        >
          <div
            className={`h-40 bg-gradient-to-br ${item.gradient} flex items-end p-4`}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-white/80 bg-white/10 px-2.5 py-1 rounded-full">
              {item.category}
            </span>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#64748B] mb-2">{item.date}</p>
            <h3 className="font-display font-bold text-[#0F172A] text-sm leading-snug mb-2 line-clamp-2">
              {item.title}
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2 mb-4">
              {item.excerpt}
            </p>
            <button
              type="button"
              className="text-xs font-semibold text-[#0A1F44] hover:text-[#00875A] transition-colors inline-flex items-center gap-1"
              data-ocid={`news.read_more.${i + 1}`}
            >
              Read More →
            </button>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

function PressTab() {
  return (
    <div className="space-y-4">
      {PRESS_ITEMS.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.35,
            delay: i * 0.07,
            ease: [0.16, 1, 0.3, 1],
          }}
          whileHover={{
            x: 4,
            transition: { type: "spring", stiffness: 260, damping: 20 },
          }}
          className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex gap-5 items-start cursor-pointer"
          style={{ boxShadow: "0 1px 3px rgba(10,31,68,0.06)" }}
          data-ocid={`press.item.${i + 1}`}
        >
          <div
            className="shrink-0 w-14 h-14 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${item.pubColor}15` }}
          >
            <NewspaperIcon
              className="w-6 h-6"
              style={{ color: item.pubColor }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="text-xs font-bold"
                style={{ color: item.pubColor }}
              >
                {item.publication}
              </span>
              <span className="text-xs text-[#64748B]">· {item.date}</span>
            </div>
            <h3 className="font-display font-semibold text-[#0F172A] text-sm leading-snug mb-2">
              {item.headline}
            </h3>
            <button
              type="button"
              className="text-xs font-semibold text-[#0A1F44] hover:text-[#00875A] transition-colors"
              data-ocid={`press.read_article.${i + 1}`}
            >
              Read Full Article →
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string }[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past Events" },
  { id: "news", label: "News" },
  { id: "press", label: "Press Coverage" },
];

export function EventsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("upcoming");

  // 🔌 BACKEND HOOK: Replace with actual API — getEvents()
  const { data: allEvents = [], isLoading } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: () => getEvents(),
  });

  const upcomingEvents = allEvents.filter((e) => e.status === "Upcoming");
  const pastEvents = allEvents.filter((e) => e.status === "Past");

  return (
    <PublicLayout>
      {/* Hero strip */}
      <section className="bg-gradient-to-br from-[#0A1F44] to-[#142C5C] py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[#C9A961] text-xs font-bold uppercase tracking-[0.2em] mb-3">
              VPCA COMMUNITY
            </p>
            <h1 className="font-display font-extrabold text-white text-4xl md:text-5xl mb-4">
              Events & News
            </h1>
            <p className="text-white/70 text-lg max-w-xl">
              Stay connected with Vadodara's real estate community — upcoming
              events, industry news, and media coverage.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sticky tabs */}
      <div
        className="sticky top-20 z-30 bg-white/95 backdrop-blur-xl border-b border-[#E2E8F0]"
        data-ocid="events.tabs"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div
            className="flex gap-0 overflow-x-auto scrollbar-hide"
            role="tablist"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative px-5 py-4 text-sm font-semibold shrink-0 transition-colors"
                style={{
                  color: activeTab === tab.id ? "#0A1F44" : "#64748B",
                }}
                data-ocid={`events.tab.${tab.id}`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="events-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A961]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {isLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            data-ocid="events.loading_state"
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-[#F8FAFC] rounded-2xl h-64 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === "upcoming" && (
                <UpcomingTab events={upcomingEvents} />
              )}
              {activeTab === "past" && <PastEventsTab events={pastEvents} />}
              {activeTab === "news" && <NewsTab />}
              {activeTab === "press" && <PressTab />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </PublicLayout>
  );
}

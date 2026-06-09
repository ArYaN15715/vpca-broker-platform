import type { Event } from "@/types";
import { Calendar, MapPin } from "lucide-react";
import { motion } from "motion/react";

const categoryColors: Record<string, string> = {
  Meeting: "bg-blue-100 text-blue-700",
  Training: "bg-purple-100 text-purple-700",
  Celebration: "bg-orange-100 text-orange-700",
  "Business Event": "bg-emerald-100 text-emerald-700",
  "Social Work": "bg-pink-100 text-pink-700",
};

interface EventCardProps {
  event: Event;
  index?: number;
}

export function EventCard({ event, index = 0 }: EventCardProps) {
  const dateObj = new Date(event.date);
  const day = dateObj.getDate();
  const month = dateObj.toLocaleString("default", { month: "short" });

  const hasImage = !!event.image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{
        y: -4,
        transition: { type: "spring", stiffness: 260, damping: 20 },
      }}
      className="group bg-card rounded-2xl border border-border overflow-hidden cursor-pointer"
      style={{
        boxShadow:
          "0 1px 3px rgba(10,31,68,0.06), 0 1px 2px rgba(10,31,68,0.04)",
      }}
      data-ocid={`events.card.${index + 1}`}
    >
      {/* Image or gradient header */}
      <div className="h-44 relative overflow-hidden">
        {hasImage ? (
          <>
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0A1F44] via-[#142C5C] to-[#00875A]" />
        )}

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm ${
              categoryColors[event.category] ?? "text-gray-700"
            }`}
          >
            {event.category}
          </span>
        </div>

        {/* Date overlay */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 text-white">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-semibold">
            {day} {month} · {event.time}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display font-bold text-foreground text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors mb-2">
          {event.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
          {event.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            <span className="truncate max-w-[140px]">{event.venue}</span>
          </span>
          <button
            type="button"
            className="text-xs font-semibold px-4 py-2 rounded-xl text-white transition-all duration-200 hover:opacity-90 hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #0A1F44 0%, #142C5C 100%)",
            }}
            data-ocid={`events.register_button.${index + 1}`}
          >
            Register
          </button>
        </div>
      </div>
    </motion.div>
  );
}

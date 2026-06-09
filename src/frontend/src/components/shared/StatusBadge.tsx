import { cn } from "@/lib/utils";

type StatusType =
  | "Hot"
  | "Warm"
  | "Cold"
  | "Follow Up"
  | "Closed"
  | "Active"
  | "Pending"
  | "Sold"
  | "Draft"
  | "Archived"
  | "Completed"
  | "Cancelled"
  | "Scheduled"
  | "Confirmed"
  | "Suspended";

const STATUS_CONFIG: Record<
  StatusType,
  {
    bg: string;
    bgDark: string;
    text: string;
    textDark: string;
    dot: string;
    dotDark: string;
    border: string;
    borderDark: string;
    pulse?: boolean;
  }
> = {
  Hot: {
    bg: "bg-red-50",
    bgDark: "dark:bg-red-950/25",
    text: "text-red-700",
    textDark: "dark:text-red-300",
    dot: "bg-red-500",
    dotDark: "dark:bg-red-400",
    border: "border-red-200",
    borderDark: "dark:border-red-800/50",
    pulse: true,
  },
  Warm: {
    bg: "bg-amber-50",
    bgDark: "dark:bg-amber-950/25",
    text: "text-amber-700",
    textDark: "dark:text-amber-300",
    dot: "bg-amber-500",
    dotDark: "dark:bg-amber-400",
    border: "border-amber-200",
    borderDark: "dark:border-amber-800/50",
  },
  Cold: {
    bg: "bg-sky-50",
    bgDark: "dark:bg-sky-950/25",
    text: "text-sky-700",
    textDark: "dark:text-sky-300",
    dot: "bg-sky-400",
    dotDark: "dark:bg-sky-400",
    border: "border-sky-200",
    borderDark: "dark:border-sky-800/50",
  },
  "Follow Up": {
    bg: "bg-indigo-50",
    bgDark: "dark:bg-indigo-950/25",
    text: "text-indigo-700",
    textDark: "dark:text-indigo-300",
    dot: "bg-indigo-500",
    dotDark: "dark:bg-indigo-400",
    border: "border-indigo-200",
    borderDark: "dark:border-indigo-800/50",
  },
  Closed: {
    bg: "bg-slate-100",
    bgDark: "dark:bg-slate-800/50",
    text: "text-slate-600",
    textDark: "dark:text-slate-300",
    dot: "bg-slate-400",
    dotDark: "dark:bg-slate-400",
    border: "border-slate-200",
    borderDark: "dark:border-slate-700/50",
  },
  Active: {
    bg: "bg-emerald-50",
    bgDark: "dark:bg-emerald-950/25",
    text: "text-emerald-700",
    textDark: "dark:text-emerald-300",
    dot: "bg-emerald-500",
    dotDark: "dark:bg-emerald-400",
    border: "border-emerald-200",
    borderDark: "dark:border-emerald-800/50",
  },
  Pending: {
    bg: "bg-amber-50",
    bgDark: "dark:bg-amber-950/25",
    text: "text-amber-700",
    textDark: "dark:text-amber-300",
    dot: "bg-amber-400",
    dotDark: "dark:bg-amber-400",
    border: "border-amber-200",
    borderDark: "dark:border-amber-800/50",
  },
  Sold: {
    bg: "bg-slate-100",
    bgDark: "dark:bg-slate-800/50",
    text: "text-slate-600",
    textDark: "dark:text-slate-300",
    dot: "bg-slate-400",
    dotDark: "dark:bg-slate-400",
    border: "border-slate-200",
    borderDark: "dark:border-slate-700/50",
  },
  Draft: {
    bg: "bg-slate-100",
    bgDark: "dark:bg-slate-800/50",
    text: "text-slate-500",
    textDark: "dark:text-slate-400",
    dot: "bg-slate-300",
    dotDark: "dark:bg-slate-500",
    border: "border-slate-200",
    borderDark: "dark:border-slate-700/50",
  },
  Archived: {
    bg: "bg-slate-100",
    bgDark: "dark:bg-slate-800/50",
    text: "text-slate-500",
    textDark: "dark:text-slate-400",
    dot: "bg-slate-300",
    dotDark: "dark:bg-slate-500",
    border: "border-slate-200",
    borderDark: "dark:border-slate-700/50",
  },
  Completed: {
    bg: "bg-emerald-50",
    bgDark: "dark:bg-emerald-950/25",
    text: "text-emerald-700",
    textDark: "dark:text-emerald-300",
    dot: "bg-emerald-500",
    dotDark: "dark:bg-emerald-400",
    border: "border-emerald-200",
    borderDark: "dark:border-emerald-800/50",
  },
  Cancelled: {
    bg: "bg-red-50",
    bgDark: "dark:bg-red-950/25",
    text: "text-red-600",
    textDark: "dark:text-red-300",
    dot: "bg-red-400",
    dotDark: "dark:bg-red-400",
    border: "border-red-200",
    borderDark: "dark:border-red-800/50",
  },
  Scheduled: {
    bg: "bg-sky-50",
    bgDark: "dark:bg-sky-950/25",
    text: "text-sky-700",
    textDark: "dark:text-sky-300",
    dot: "bg-sky-500",
    dotDark: "dark:bg-sky-400",
    border: "border-sky-200",
    borderDark: "dark:border-sky-800/50",
  },
  Confirmed: {
    bg: "bg-emerald-50",
    bgDark: "dark:bg-emerald-950/25",
    text: "text-emerald-700",
    textDark: "dark:text-emerald-300",
    dot: "bg-emerald-500",
    dotDark: "dark:bg-emerald-400",
    border: "border-emerald-200",
    borderDark: "dark:border-emerald-800/50",
  },
  Suspended: {
    bg: "bg-red-50",
    bgDark: "dark:bg-red-950/25",
    text: "text-red-600",
    textDark: "dark:text-red-300",
    dot: "bg-red-400",
    dotDark: "dark:bg-red-400",
    border: "border-red-200",
    borderDark: "dark:border-red-800/50",
  },
};

interface StatusBadgeProps {
  status: StatusType;
  size?: "sm" | "md" | "lg";
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({
  status,
  size = "md",
  className,
  showDot = true,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    bg: "bg-muted",
    bgDark: "",
    text: "text-muted-foreground",
    textDark: "",
    dot: "bg-muted-foreground",
    dotDark: "",
    border: "border-border",
    borderDark: "",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[11px] gap-1.5",
    md: "px-2.5 py-1 text-xs gap-1.5",
    lg: "px-3 py-1.5 text-sm gap-2",
  };

  const dotSizes = {
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold border transition-all duration-200",
        sizeClasses[size],
        config.bg,
        config.bgDark,
        config.text,
        config.textDark,
        config.border,
        config.borderDark,
        className,
      )}
    >
      {showDot && (
        <span className="relative flex items-center justify-center flex-shrink-0">
          <span
            className={cn(
              "rounded-full",
              dotSizes[size],
              config.dot,
              config.dotDark,
            )}
          />
          {config.pulse && (
            <span
              className={cn(
                "absolute inline-flex rounded-full opacity-60 animate-ping",
                dotSizes[size],
                config.dot,
                config.dotDark,
              )}
            />
          )}
        </span>
      )}
      {status}
    </span>
  );
}

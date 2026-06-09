import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { InboxIcon } from "lucide-react";
import { motion } from "motion/react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  variant?: "default" | "compact";
}

export function EmptyState({
  icon: Icon = InboxIcon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  variant = "default",
}: EmptyStateProps) {
  const isCompact = variant === "compact";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex flex-col items-center justify-center text-center",
        isCompact ? "py-10 px-4" : "py-20 px-6",
        className,
      )}
      data-ocid="empty_state"
    >
      {/* Gradient icon circle */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "relative flex items-center justify-center rounded-2xl mb-5",
          isCompact ? "w-14 h-14" : "w-20 h-20",
          "bg-gradient-to-br from-[#0A1F44]/5 via-[#0A1F44]/10 to-[#C9A961]/10",
          "dark:from-[#0A1F44]/30 dark:via-[#0A1F44]/20 dark:to-[#C9A961]/20",
          "border border-[#0A1F44]/10 dark:border-[#C9A961]/10",
        )}
      >
        <Icon
          className={cn(
            "text-[#0A1F44]/40 dark:text-[#C9A961]/50",
            isCompact ? "w-7 h-7" : "w-10 h-10",
          )}
          strokeWidth={1.5}
        />
        {/* Subtle glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#C9A961]/5 to-transparent opacity-50" />
      </motion.div>

      {/* Title */}
      <motion.h3
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "font-display font-bold text-foreground tracking-tight",
          isCompact ? "text-base mb-1.5" : "text-xl mb-2",
        )}
      >
        {title}
      </motion.h3>

      {/* Description */}
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "text-muted-foreground leading-relaxed mb-6",
            isCompact ? "text-sm max-w-[260px]" : "text-sm max-w-sm",
          )}
        >
          {description}
        </motion.p>
      )}

      {/* CTA Button */}
      {actionLabel && onAction && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Button
            onClick={onAction}
            className={cn(
              "font-semibold transition-all duration-200",
              "bg-gradient-to-r from-[#0A1F44] to-[#142C5C] hover:from-[#142C5C] hover:to-[#1a3a75]",
              "text-white shadow-lg shadow-[#0A1F44]/20 hover:shadow-xl hover:shadow-[#0A1F44]/30",
              "hover:-translate-y-0.5 active:translate-y-0",
              isCompact
                ? "h-9 px-4 text-sm rounded-xl"
                : "h-10 px-6 rounded-xl",
            )}
          >
            {actionLabel}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}

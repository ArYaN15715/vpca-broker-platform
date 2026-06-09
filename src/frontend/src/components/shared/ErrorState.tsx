import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "Failed to load data. Please try again.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex flex-col items-center justify-center py-16 px-6 text-center",
        className,
      )}
      data-ocid="error_state"
    >
      {/* Animated error icon */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex items-center justify-center w-20 h-20 rounded-2xl mb-5"
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-red-500/10 to-orange-500/10 dark:from-red-500/20 dark:to-orange-500/15" />
        <div className="absolute inset-0 rounded-2xl border border-red-500/15 dark:border-red-500/20" />
        <motion.div
          animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
          transition={{ delay: 0.5, duration: 0.6, ease: "easeInOut" }}
        >
          <AlertTriangle
            className="w-10 h-10 text-red-500/80 dark:text-red-400/80"
            strokeWidth={1.5}
          />
        </motion.div>
      </motion.div>

      {/* Title */}
      <motion.h3
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="font-display font-bold text-foreground text-xl mb-2 tracking-tight"
      >
        {title}
      </motion.h3>

      {/* Message */}
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="text-muted-foreground text-sm max-w-sm leading-relaxed mb-8"
      >
        {message}
      </motion.p>

      {/* Retry button */}
      {onRetry && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Button
            variant="outline"
            onClick={onRetry}
            className={cn(
              "gap-2.5 font-semibold h-10 px-5 rounded-xl",
              "border-[#0A1F44]/20 dark:border-[#C9A961]/20",
              "hover:bg-[#0A1F44]/5 dark:hover:bg-[#C9A961]/10",
              "hover:border-[#0A1F44]/30 dark:hover:border-[#C9A961]/30",
              "transition-all duration-200",
              "hover:-translate-y-0.5 active:translate-y-0",
            )}
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}

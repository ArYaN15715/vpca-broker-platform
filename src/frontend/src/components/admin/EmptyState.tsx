import { Users } from "lucide-react";
import { motion } from "motion/react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ElementType;
}

export function EmptyState({
  title = "No brokers found",
  description = "Try adjusting your filters or search criteria",
  icon: Icon = Users,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 px-4"
      data-ocid="admin.brokers_empty_state"
    >
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0A1F44]/10 to-[#C9A961]/10 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-[#0A1F44]/40" />
      </div>
      <h3 className="text-lg font-display font-semibold text-foreground mb-1">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm">
        {description}
      </p>
    </motion.div>
  );
}

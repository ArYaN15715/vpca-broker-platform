import { TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

interface AdminKPICardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  trend?: number;
  accentColor: string;
  gradient?: string;
  index?: number;
}

export function AdminKPICard({
  label,
  value,
  icon: Icon,
  trend,
  accentColor,
  gradient,
  index = 0,
}: AdminKPICardProps) {
  const isPositive = trend && trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -4, transition: { duration: 0.3 } }}
      className="relative overflow-hidden rounded-2xl p-5 border border-border bg-card transition-shadow duration-300 hover:shadow-elevated group"
      data-ocid={`admin.kpi.${label.toLowerCase().replace(/ /g, "_")}`}
    >
      {/* Gradient accent bar at top */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ background: gradient || accentColor }}
      />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            {label}
          </p>
          <p
            className="text-3xl font-bold font-mono text-foreground tabular-nums"
            style={{ color: accentColor }}
          >
            {value.toLocaleString()}
          </p>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-red-500" />
              )}
              <span
                className={`text-xs font-medium ${
                  isPositive ? "text-emerald-500" : "text-red-500"
                }`}
              >
                {isPositive ? "+" : ""}
                {trend}%
              </span>
              <span className="text-xs text-muted-foreground">
                vs last month
              </span>
            </div>
          )}
        </div>

        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: `${accentColor}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: accentColor }} />
        </div>
      </div>
    </motion.div>
  );
}

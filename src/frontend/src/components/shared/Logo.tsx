import { cn } from "@/lib/utils";
import { Building2 } from "lucide-react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  className?: string;
}

export function Logo({ size = "md", variant = "dark", className }: LogoProps) {
  const sizes = {
    sm: {
      icon: 18,
      text: "text-lg",
      sub: "text-[8px]",
      gap: "gap-2",
      pad: "p-1.5",
    },
    md: {
      icon: 24,
      text: "text-xl",
      sub: "text-[10px]",
      gap: "gap-2.5",
      pad: "p-2",
    },
    lg: {
      icon: 32,
      text: "text-2xl",
      sub: "text-xs",
      gap: "gap-3",
      pad: "p-2.5",
    },
  };
  const s = sizes[size];
  const isDark = variant === "dark";

  return (
    <div className={cn("flex items-center", s.gap, className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-xl flex-shrink-0",
          s.pad,
        )}
        style={{
          background: isDark ? "#0A1F44" : "rgba(255,255,255,0.12)",
        }}
      >
        <Building2 size={s.icon} style={{ color: "#C9A961" }} strokeWidth={2} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            s.text,
            "font-display font-extrabold tracking-tight leading-none",
          )}
          style={{ color: isDark ? "#0A1F44" : "#ffffff" }}
        >
          VPCA
        </span>
        <span
          className={cn(
            s.sub,
            "font-body font-semibold tracking-[0.15em] uppercase leading-none mt-0.5",
          )}
          style={{ color: isDark ? "#64748B" : "rgba(255,255,255,0.65)" }}
        >
          Vadodara Brokers
        </span>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";
import { useState } from "react";
import type { ReactNode } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopBar } from "./DashboardTopBar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 50%, #EEF2F7 100%)",
      }}
      data-ocid="dashboard.layout"
    >
      {/* Sidebar */}
      <DashboardSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
      />

      {/* Main Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <DashboardTopBar onMenuToggle={() => setCollapsed((v) => !v)} />
        <main
          className={cn("flex-1 overflow-y-auto", "p-5 sm:p-7 lg:p-8")}
          style={{
            background:
              "linear-gradient(180deg, rgba(248,250,252,0.6) 0%, rgba(241,245,249,0.4) 100%)",
          }}
          data-ocid="dashboard.main_content"
        >
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

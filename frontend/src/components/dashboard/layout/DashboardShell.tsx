
"use client";

import { Suspense, useState, type ReactNode } from "react";

import DashboardHeader from "@/components/dashboard/layout/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/layout/DashboardSidebar";

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-background font-sans text-foreground"
    >
      {/* Dashboard Header */}
      <DashboardHeader
        onMenuClick={() => setSidebarOpen((prev) => !prev)}
        collapsed={collapsed}
      />

      {/* Dashboard Sidebar */}
      <Suspense fallback={null}>
        <DashboardSidebar
          isOpen={sidebarOpen}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((prev) => !prev)}
          onClose={() => setSidebarOpen(false)}
        />
      </Suspense>

      {/* Main Content */}
      <main
        className={`
          min-h-[calc(100vh-72px)]
          min-w-0
          px-4
          pb-6
          pt-24
          font-sans
          transition-[margin]
          duration-300
          ease-in-out
          sm:px-6
          sm:pb-8
          lg:px-8
          lg:pb-8
          ${collapsed ? "lg:mr-[72px]" : "lg:mr-[260px]"}
        `}
      >
        {children}
      </main>
    </div>
  );
}

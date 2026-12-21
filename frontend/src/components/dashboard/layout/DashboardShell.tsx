// frontend/src/components/dashboard/layout/DashboardShell.tsx
"use client";

import { useState, type ReactNode } from "react";
import DashboardHeader from "@/components/dashboard/layout/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/layout/DashboardSidebar";

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <DashboardHeader onMenuClick={() => setSidebarOpen((p) => !p)} />
      
      <DashboardSidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* تم تغيير الخلفية إلى bg-gray-50 هنا */}
      <main className="min-h-[calc(100vh-72px)] min-w-0 bg-gray-50 pt-[72px] transition-[margin] duration-300 lg:mr-[260px]">
        {children}
      </main>
    </div>
  );
}
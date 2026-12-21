// frontend/src/components/dashboard/layout/DashboardSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, X } from "lucide-react";

import {
  dashboardNavigation,
  dashboardSections,
  type NavSection,
} from "@/config/dashboard-navigation";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DashboardSidebar({
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [openSection, setOpenSection] = useState<string | null>(null);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const toggleSection = (title: string) => {
    setOpenSection((prev) => (prev === title ? null : title));
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="إغلاق القائمة الجانبية"
          onClick={onClose}
          className="
            fixed inset-x-0 bottom-0 top-[72px] z-30
            bg-black/40 backdrop-blur-[2px]
            lg:hidden
          "
        />
      )}

      {/* Sidebar */}
      <aside
        dir="rtl"
        aria-label="القائمة الجانبية"
        className={`
          fixed right-0 top-[72px] z-40
          flex h-[calc(100dvh-72px)] w-[260px]
          flex-col overflow-hidden
          border-l border-border bg-white
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Navigation */}
        <nav
          aria-label="أقسام النظام"
          className="
            flex-1 overflow-y-auto overflow-x-hidden
            px-3 py-4 space-y-1
            [scrollbar-width:none]
            [-ms-overflow-style:none]
            [&::-webkit-scrollbar]:!hidden
          "
        >
          {/* Dashboard Home */}
          {dashboardNavigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`
                  group flex min-h-11 items-center gap-3
                  rounded-lg px-3 py-3
                  text-[13px] font-semibold
                  transition-colors duration-200
                  ${
                    active
                      ? "bg-primary !text-white hover:bg-primary-dark"
                      : "bg-transparent text-primary-dark hover:bg-primary-light"
                  }
                `}
              >
                {Icon && (
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.2 : 1.8}
                    className={`shrink-0 ${
                      active ? "!text-white" : "text-primary-dark"
                    }`}
                  />
                )}
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
              </Link>
            );
          })}

          <div className="my-3 h-px bg-border" />

          {/* Sections */}
          {dashboardSections.map((section: NavSection) => {
            const isExpanded = openSection === section.title;
            const SectionIcon = section.icon;
            const hasActiveItem = section.items.some((i) => isActive(i.href));

            return (
              <div key={section.title} className="mb-1">
                <button
                  type="button"
                  onClick={() => toggleSection(section.title)}
                  aria-expanded={isExpanded}
                  className={`
                    flex w-full min-h-11 items-center gap-3
                    rounded-lg px-3 py-3
                    text-[13px] font-bold
                    transition-colors duration-200
                    ${
                      hasActiveItem
                        ? "bg-primary-light text-primary"
                        : "text-primary-dark hover:bg-primary-light"
                    }
                  `}
                >
                  <SectionIcon size={19} strokeWidth={1.8} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-right">
                    {section.title}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 transition-transform duration-200 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="mt-1 space-y-1 pr-4">
                    {section.items.map((item) => {
                      const active = isActive(item.href);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className={`
                            flex min-h-10 items-center gap-2.5
                            rounded-md px-3 py-2
                            text-[12px] font-semibold
                            transition-colors duration-200
                            ${
                              active
                                ? "bg-primary !text-white"
                                : "text-text-secondary hover:bg-primary-light hover:text-primary-dark"
                            }
                          `}
                        >
                          {Icon && (
                            <Icon
                              size={16}
                              strokeWidth={active ? 2 : 1.6}
                              className={`shrink-0 ${
                                active ? "!text-white" : ""
                              }`}
                            />
                          )}
                          <span className="min-w-0 flex-1 truncate">
                            {item.title}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

       
      </aside>
    </>
  );
}
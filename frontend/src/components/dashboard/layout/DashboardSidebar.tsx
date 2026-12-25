"use client";

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, X, ChevronLeft, ChevronRight } from "lucide-react";

import Button from "@/components/ui/Button";

import {
  dashboardNavigation,
  dashboardSections,
  type NavSection,
} from "@/config/dashboard-navigation";

interface DashboardSidebarProps {
  isOpen: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onClose: () => void;
}

export default function DashboardSidebar({
  isOpen,
  collapsed,
  onToggleCollapsed,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [openSection, setOpenSection] = useState<string | null>(null);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const toggleSection = (title: string) => {
    if (collapsed) {
      onToggleCollapsed();
      setOpenSection(title);
      return;
    }
    setOpenSection((prev) => (prev === title ? null : title));
  };

  function navigateTo(href: string) {
    router.push(href);
    onClose();
  }

  const buttonFocusStyles =
    "!outline-none !ring-0 !ring-offset-0 focus:!outline-none focus:!ring-0 focus-visible:!outline-none focus-visible:!ring-0 active:!outline-none";

  // عرض السايدبار: 260 موسّع / 72 مصغّر
  const sidebarWidth = collapsed ? 72 : 260;
  // الزر في منتصف الحافة: نطرح نصف عرض الزر (28/2 = 14)
  const toggleButtonRight = sidebarWidth - 14;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="إغلاق القائمة الجانبية"
          onClick={onClose}
          className="
            fixed inset-0 z-[55]
            bg-black/40 backdrop-blur-[2px]
            lg:hidden
          "
        />
      )}

      {/* Sidebar */}
      <aside
        dir="rtl"
        aria-label="القائمة الجانبية"
        data-collapsed={collapsed}
        className={`
          fixed right-0 top-0 z-[60]
          flex h-dvh
          flex-col overflow-hidden
          rounded-l-3xl
          border-l border-white/10
          bg-primary-dark
          shadow-xl
          transition-[transform,width] duration-300 ease-in-out
          ${collapsed ? "w-[72px]" : "w-[260px]"}
          ${isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Branding */}
        <div
          className={`
            flex h-[72px] shrink-0 items-center
            border-b border-white/10
            ${
              collapsed
                ? "justify-center px-2"
                : "justify-between gap-3 px-4"
            }
          `}
        >
          {collapsed ? (
            <div
              className="
                flex h-11 w-11 shrink-0 items-center justify-center
                overflow-hidden rounded-xl
                border border-white/15 bg-white p-1
              "
            >
              <Image
                src="/images/logo.png"
                alt="Coffee ERP"
                width={60}
                height={60}
                priority
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="
                  flex h-11 w-11 shrink-0 items-center justify-center
                  overflow-hidden rounded-xl
                  border border-white/15 bg-white p-1
                "
              >
                <Image
                  src="/images/logo.png"
                  alt="Coffee ERP"
                  width={60}
                  height={60}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <h1
                  dir="ltr"
                  className="
                    truncate text-lg font-extrabold
                    tracking-[0.1em] leading-none
                    text-white
                  "
                >
                  Coffee
                </h1>

                <p className="mt-1 text-[10px] font-medium text-[#D8C2AF]">
                  ERP System
                </p>
              </div>
            </div>
          )}

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className={`
              flex h-8 w-8 shrink-0 items-center justify-center
              rounded-lg text-white
              outline-none ring-0
              transition-colors hover:bg-white/10
              focus:outline-none focus:ring-0
              lg:hidden
              ${collapsed ? "absolute left-2 top-4" : ""}
            `}
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="أقسام النظام"
          className={`
            flex-1 overflow-y-auto overflow-x-hidden
            [scrollbar-width:none]
            [-ms-overflow-style:none]
            [&::-webkit-scrollbar]:!hidden
            ${collapsed ? "space-y-1 px-2 py-4" : "space-y-1 px-3 py-4"}
          `}
        >
          {/* Dashboard Home */}
          {dashboardNavigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Button
                key={item.href}
                type="button"
                variant={active ? "sidebarActive" : "sidebar"}
                onClick={() => navigateTo(item.href)}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.title : undefined}
                className={`
                  !h-11 !w-full
                  !rounded-lg !border-0
                  !text-[13px] !font-semibold
                  ${
                    collapsed
                      ? "!justify-center !px-0"
                      : "!justify-start !px-3"
                  }
                  ${buttonFocusStyles}
                `}
              >
                {Icon && (
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.2 : 1.8}
                    className="shrink-0 !text-white"
                  />
                )}

                {!collapsed && (
                  <span className="min-w-0 flex-1 truncate text-right">
                    {item.title}
                  </span>
                )}
              </Button>
            );
          })}

          {/* Divider */}
          <div className="my-4 h-px bg-white/10" />

          {/* Sections */}
          {dashboardSections.map((section: NavSection) => {
            const isExpanded = openSection === section.title && !collapsed;
            const SectionIcon = section.icon;
            const hasActiveItem = section.items.some((item) =>
              isActive(item.href)
            );

            return (
              <div key={section.title} className="mb-1">
                <Button
                  type="button"
                  variant={hasActiveItem ? "sidebarActive" : "sidebar"}
                  onClick={() => toggleSection(section.title)}
                  aria-expanded={isExpanded}
                  title={collapsed ? section.title : undefined}
                  className={`
                    !h-11 !w-full
                    !rounded-lg !border-0
                    !text-[13px] !font-bold
                    ${
                      collapsed
                        ? "!justify-center !px-0"
                        : "!justify-start !px-3"
                    }
                    ${buttonFocusStyles}
                  `}
                >
                  <SectionIcon
                    size={19}
                    strokeWidth={1.8}
                    className="shrink-0 !text-white"
                  />

                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate text-right">
                        {section.title}
                      </span>

                      <ChevronDown
                        size={16}
                        className={`
                          shrink-0 !text-white
                          transition-transform duration-200
                          ${isExpanded ? "rotate-180" : ""}
                        `}
                      />
                    </>
                  )}
                </Button>

                {/* Section Items */}
                {isExpanded && !collapsed && (
                  <div className="mt-2 space-y-1 pr-4">
                    {section.items.map((item) => {
                      const active = isActive(item.href);
                      const Icon = item.icon;

                      return (
                        <Button
                          key={item.href}
                          type="button"
                          variant={active ? "sidebarActive" : "sidebar"}
                          onClick={() => navigateTo(item.href)}
                          aria-current={active ? "page" : undefined}
                          className={`
                            !h-10 !w-full !justify-start !px-3
                            !rounded-lg !border-0
                            !text-xs !font-semibold
                            ${buttonFocusStyles}
                          `}
                        >
                          {Icon && (
                            <Icon
                              size={16}
                              strokeWidth={active ? 2 : 1.6}
                              className="shrink-0 !text-white"
                            />
                          )}

                          <span className="min-w-0 flex-1 truncate text-right">
                            {item.title}
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

<button
  type="button"
  onClick={onToggleCollapsed}
  aria-label={
    collapsed ? "توسيع القائمة الجانبية" : "تصغير القائمة الجانبية"
  }
  aria-expanded={!collapsed}
  title={collapsed ? "توسيع القائمة" : "تصغير القائمة"}
  style={{ right: toggleButtonRight }}
  className="
    fixed top-[91px] z-[70]
    hidden lg:flex
    h-7 w-7 items-center justify-center
    rounded-lg
    bg-background
    text-[color:var(--text-muted)]
    transition-colors duration-200
    hover:bg-[color:var(--primary-light)]
    hover:text-[color:var(--primary)]
    focus-visible:outline-none
    focus-visible:ring-1
    focus-visible:ring-[color:var(--accent)]
  "
>
  {collapsed ? (
    <ChevronLeft size={17} strokeWidth={2} />
  ) : (
    <ChevronRight size={17} strokeWidth={2} />
  )}
</button>
    </>
  );
}
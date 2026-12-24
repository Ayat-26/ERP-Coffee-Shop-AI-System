
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";

interface TableAction {
  label: string;
  onClick: () => void;
  icon: ReactNode;
  variant?: "default" | "danger";
  disabled?: boolean;
}

interface TableActionsProps {
  actions: TableAction[];
}

interface MenuPosition {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

export default function TableActions({
  actions,
}: TableActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] =
    useState<MenuPosition | null>(null);

  const visibleActions = actions.slice(0, 2);
  const remainingActions = actions.slice(2);

  const getActionClass = (variant?: "default" | "danger") =>
    variant === "danger"
      ? "text-danger hover:bg-danger-light"
      : "text-text-secondary hover:bg-primary-light hover:text-primary";

  const handleMenuToggle = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const menuWidth = 170;
    const estimatedMenuHeight = Math.min(
      remainingActions.length * 42 + 8,
      280
    );

    const spaceBelow = window.innerHeight - rect.bottom;
    const placement =
      spaceBelow < estimatedMenuHeight + 16 ? "top" : "bottom";

    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - menuWidth - 8)
    );

    setMenuPosition({
      top:
        placement === "top"
          ? rect.top - 8
          : rect.bottom + 8,
      left,
      placement,
    });

    setMenuOpen(true);
  };

  return (
    <div className="flex items-center justify-center gap-1.5">
      {visibleActions.map((action, index) => (
        <button
          key={`${action.label}-${index}`}
          type="button"
          title={action.label}
          aria-label={action.label}
          onClick={action.onClick}
          disabled={action.disabled}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${getActionClass(
            action.variant
          )}`}
        >
          {action.icon}
        </button>
      ))}

      {remainingActions.length > 0 && (
        <button
          type="button"
          title="المزيد من الإجراءات"
          aria-label="المزيد من الإجراءات"
          aria-expanded={menuOpen}
          onClick={handleMenuToggle}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
            menuOpen
              ? "bg-primary-light text-primary"
              : "text-text-secondary hover:bg-primary-light hover:text-primary"
          }`}
        >
          <MoreHorizontal size={19} />
        </button>
      )}

      {menuOpen &&
        menuPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="إغلاق القائمة"
              className="fixed inset-0 z-[9998] cursor-default"
              onClick={() => setMenuOpen(false)}
            />

            <div
              style={{
                position: "fixed",
                top: menuPosition.top,
                left: menuPosition.left,
                transform:
                  menuPosition.placement === "top"
                    ? "translateY(-100%)"
                    : "none",
              }}
              className="z-[9999] w-[170px] max-h-[280px] overflow-y-auto rounded-lg border border-border bg-surface py-1 shadow-lg"
            >
              {remainingActions.map((action, index) => (
                <button
                  key={`${action.label}-${index}`}
                  type="button"
                  disabled={action.disabled}
                  onClick={() => {
                    setMenuOpen(false);
                    action.onClick();
                  }}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-right text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${getActionClass(
                    action.variant
                  )}`}
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                    {action.icon}
                  </span>

                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </>,
          document.body
        )}
    </div>
  );
}

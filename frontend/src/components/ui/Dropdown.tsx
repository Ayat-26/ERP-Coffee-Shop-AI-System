
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: "start" | "end";
  width?: string;
  disabled?: boolean;
}

export default function Dropdown({
  trigger,
  items,
  align = "end",
  width = "w-48",
  disabled = false,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center justify-center disabled:cursor-not-allowed disabled:opacity-50"
      >
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute top-full z-50 mt-2 ${width} ${
            align === "start" ? "start-0" : "end-0"
          } overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-[var(--shadow-dropdown)]`}
        >
          {items.map((item, index) => (
            <div key={`${item.label}-${index}`}>
              {item.separator && (
                <div className="my-1 border-t border-border" />
              )}

              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-right text-sm transition-colors
                  ${
                    item.danger
                      ? "text-danger hover:bg-danger-light"
                      : "text-foreground hover:bg-surface-secondary"
                  }
                  disabled:cursor-not-allowed disabled:opacity-40`}
              >
                {item.icon && (
                  <span className="flex shrink-0 items-center">
                    {item.icon}
                  </span>
                )}

                <span>{item.label}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

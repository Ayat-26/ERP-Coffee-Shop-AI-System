
"use client";

import { useEffect } from "react";
import { Bell, CheckCheck, X } from "lucide-react";

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationsModal({
  isOpen,
  onClose,
}: NotificationsModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-black/40 p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-title"
        className="
          flex max-h-[85dvh] w-full max-w-lg flex-col
          overflow-hidden rounded-2xl
          border border-border bg-surface
          shadow-dropdown
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl bg-primary-light text-primary
              "
            >
              <Bell size={20} />
            </div>

            <div>
              <h2
                id="notifications-title"
                className="text-base font-bold text-foreground"
              >
                الإشعارات
              </h2>

              <p className="mt-0.5 text-xs text-text-muted">
                متابعة آخر التنبيهات والتحديثات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإشعارات"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-lg text-text-muted
              transition-colors hover:bg-surface-secondary
              hover:text-foreground
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* Notifications Content */}
        <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center px-5 py-10">
          <div
            className="
              mb-4 flex h-16 w-16 items-center justify-center
              rounded-full bg-primary-light text-primary
            "
          >
            <CheckCheck size={28} strokeWidth={1.7} />
          </div>

          <h3 className="text-sm font-semibold text-foreground">
            لا توجد إشعارات حاليًا
          </h3>

          <p className="mt-2 max-w-xs text-center text-xs leading-6 text-text-muted">
            ستظهر هنا الإشعارات والتنبيهات الجديدة المتعلقة بنشاط النظام.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-border px-5 py-3">
          <p className="text-center text-xs text-text-muted">
            جميع الإشعارات ستظهر في هذا القسم
          </p>
        </div>
      </section>
    </div>
  );
}

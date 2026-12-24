
"use client";

import { useEffect } from "react";
import {
  X,
  UserRound,
  LogOut,
  ShieldCheck,
  Building2,
  User,
  Clock,
  Shield,
} from "lucide-react";

import type { User as UserType } from "@/types/auth";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType | null;
  userLoading: boolean;
  profileError: string;
  onLogout: () => void;
}

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  userLoading,
  profileError,
  onLogout,
}: ProfileModalProps) {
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
        bg-black/40 backdrop-blur-[3px]
        p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        dir="rtl"
        className="
          relative w-full max-w-md
          max-h-[85dvh] overflow-y-auto
          rounded-2xl border border-border
          bg-surface shadow-dropdown
        "
      >
        {/* Header */}
        <div
          className="
            flex items-center justify-between
            border-b border-border
            px-5 py-4
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl bg-primary-light text-primary
              "
            >
              <UserRound size={21} />
            </div>

            <div>
              <h2
                id="profile-modal-title"
                className="text-base font-bold text-foreground"
              >
                الملف الشخصي
              </h2>

              <p className="mt-0.5 text-xs text-text-muted">
                معلومات الحساب
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-lg text-text-muted
              transition-colors hover:bg-surface-secondary
              hover:text-foreground
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-primary
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* User Information */}
        <div className="p-5">
          <div className="mb-5 flex items-center gap-3">
            <div
              className="
                flex h-14 w-14 shrink-0 items-center justify-center
                rounded-full bg-primary-light text-primary
              "
            >
              <UserRound size={27} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-bold text-foreground">
                {user?.username || "المستخدم"}
              </p>

              <p className="mt-1 truncate text-sm text-text-secondary">
                {user?.email || "لا يوجد بريد إلكتروني"}
              </p>

              {user && (
                <span
                  className={`
                    mt-2 inline-flex items-center gap-1.5
                    rounded-full px-2.5 py-1
                    text-[11px] font-semibold
                    ${
                      user.is_active
                        ? "bg-success-light text-success"
                        : "bg-danger-light text-danger"
                    }
                  `}
                >
                  <span
                    className={`
                      h-1.5 w-1.5 rounded-full
                      ${user.is_active ? "bg-success" : "bg-danger"}
                    `}
                  />
                  {user.is_active ? "حساب نشط" : "حساب غير نشط"}
                </span>
              )}
            </div>
          </div>

          {userLoading && (
            <p className="mb-4 rounded-lg bg-background p-3 text-center text-sm text-text-muted">
              جارٍ تحميل بيانات الحساب...
            </p>
          )}

          {profileError && (
            <p className="mb-4 rounded-lg bg-danger-light p-3 text-sm text-danger">
              {profileError}
            </p>
          )}

          {user && (
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="border-b border-border bg-background px-4 py-3">
                <h3 className="text-xs font-bold text-text-secondary">
                  تفاصيل الحساب
                </h3>
              </div>

              <div className="divide-y divide-border">
                <InfoRow
                  icon={<User size={16} />}
                  label="رقم المستخدم"
                  value={user.user_id}
                />

                <InfoRow
                  icon={<Building2 size={16} />}
                  label="رقم الشركة"
                  value={user.company_id}
                />

                {user.employee_id !== null && (
                  <InfoRow
                    icon={<UserRound size={16} />}
                    label="رقم الموظف"
                    value={user.employee_id}
                  />
                )}

                <InfoRow
                  icon={<ShieldCheck size={16} />}
                  label="حالة الحساب"
                  value={user.is_active ? "نشط" : "غير نشط"}
                  valueClassName={
                    user.is_active ? "text-success" : "text-danger"
                  }
                />

                <InfoRow
                  icon={<Shield size={16} />}
                  label="المصادقة الثنائية"
                  value={user.mfa_enabled ? "مفعّلة" : "غير مفعّلة"}
                />

                {user.last_login_at && (
                  <InfoRow
                    icon={<Clock size={16} />}
                    label="آخر تسجيل دخول"
                    value={new Date(user.last_login_at).toLocaleString("ar")}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4">
          <button
            type="button"
            onClick={onLogout}
            className="
              flex w-full items-center justify-center gap-2
              rounded-xl bg-danger-light px-4 py-3
              text-sm font-semibold text-danger
              transition-colors hover:bg-danger hover:text-white
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-danger
            "
          >
            <LogOut size={18} />
            تسجيل الخروج
          </button>
        </div>
      </section>
    </div>
  );
}

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  valueClassName?: string;
}

function InfoRow({
  icon,
  label,
  value,
  valueClassName = "text-foreground",
}: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2 text-text-secondary">
        <span className="shrink-0 text-text-muted">{icon}</span>
        <span className="truncate text-xs">{label}</span>
      </div>

      <span
        className={`
          max-w-[55%] break-words text-left
          text-xs font-semibold
          ${valueClassName}
        `}
      >
        {value}
      </span>
    </div>
  );
}

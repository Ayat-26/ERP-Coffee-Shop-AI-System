
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { authService } from "@/services/auth.service";
import type { User } from "@/types/auth";

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

export default function DashboardHeader({
  onMenuClick,
}: DashboardHeaderProps) {
  const router = useRouter();
  const profileRef = useRef<HTMLDivElement>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // Load current user
  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const currentUser = await authService.me();

        if (active) {
          setUser(currentUser);
          setProfileError("");
        }
      } catch {
        if (active) {
          setProfileError("تعذر تحميل بيانات المستخدم.");
        }
      } finally {
        if (active) {
          setUserLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Navigate to login page
  function handleLogout() {
    setProfileOpen(false);
    router.push("/login");
  }

  // Toggle mobile search
  function handleSearchToggle() {
    setSearchOpen((previous) => !previous);
    setProfileOpen(false);
  }

  // Toggle profile menu
  function handleProfileToggle() {
    setProfileOpen((previous) => !previous);
    setSearchOpen(false);
  }

  return (
   <header
  dir="rtl"
  className="
    fixed inset-x-0 top-0 z-50
    h-[72px] w-full
    border-b border-border
    bg-surface
  "
>
      <div
        className="
          relative flex h-[72px] w-full
          items-center justify-between
          gap-2 px-3
          sm:gap-3 sm:px-5
          lg:px-8
        "
      >
        {/* Right: Menu and Branding */}
        <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              onMenuClick();
            }}
            aria-label="فتح القائمة الجانبية"
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-xl text-text-secondary
              transition-colors hover:bg-primary-light
              hover:text-primary
              lg:hidden
            "
          >
            <Menu size={22} />
          </button>

          {/* Logo */}
          <div className="hidden shrink-0 items-center sm:flex">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                overflow-hidden rounded-lg
                border border-border bg-surface p-1
                sm:h-11 sm:w-11
                lg:h-12 lg:w-12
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
          </div>

          {/* System Name */}
          <div className="hidden min-w-0 sm:block">
            <h1
              dir="ltr"
              className="
                truncate text-base font-extrabold
                tracking-[0.08em] leading-none text-primary
                sm:text-lg sm:tracking-[0.1em]
                lg:text-xl lg:tracking-[0.12em]
              "
            >
              Coffee
            </h1>
          </div>
        </div>

        {/* Center: Desktop Search */}
        <div className="mx-3 hidden w-full max-w-md md:block lg:mx-6">
          <div className="relative">
            <Search
              size={19}
              className="
                absolute right-3 top-1/2
                -translate-y-1/2 text-text-muted
              "
            />

            <input
              type="search"
              placeholder="ابحث في النظام..."
              aria-label="البحث في النظام"
              className="
                h-10 w-full rounded-xl
                border border-border bg-background
                pr-10 pl-4 text-sm text-foreground
                outline-none transition-all
                placeholder:text-text-muted
                focus:border-border-focus
                focus:ring-2 focus:ring-primary/10
              "
            />
          </div>
        </div>

        {/* Left: Actions and Profile */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:gap-3">
          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={handleSearchToggle}
            aria-label={
              searchOpen ? "إغلاق البحث" : "فتح البحث"
            }
            aria-expanded={searchOpen}
            className="
              flex h-9 w-9 items-center justify-center
              rounded-xl text-text-secondary
              transition-colors hover:bg-primary-light
              hover:text-primary
              md:hidden
            "
          >
            {searchOpen ? (
              <X size={21} />
            ) : (
              <Search size={21} />
            )}
          </button>

          {/* Notifications */}
          <button
            type="button"
            onClick={() => setProfileOpen(false)}
            aria-label="الإشعارات"
            title="الإشعارات"
            className="
              relative flex h-9 w-9 items-center justify-center
              rounded-xl text-text-secondary
              transition-colors hover:bg-primary-light
              hover:text-primary
            "
          >
            <Bell size={21} />
          </button>

          <div className="mx-1 h-8 w-px bg-border" />

          {/* User Profile */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={handleProfileToggle}
              aria-label="الملف الشخصي"
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className="
                flex items-center gap-2 rounded-xl
                p-1.5 transition-colors
                hover:bg-surface-secondary
              "
            >
              <div
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-full bg-primary-light text-primary
                "
              >
                <UserRound size={19} />
              </div>

              <div className="hidden text-right sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-foreground">
                  {userLoading
                    ? "جارٍ التحميل..."
                    : user?.username || "المستخدم"}
                </p>

                <p className="text-[11px] text-text-muted">
                  {user
                    ? user.is_active
                      ? "حساب نشط"
                      : "حساب غير نشط"
                    : "الحساب"}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`
                  hidden text-text-muted transition-transform sm:block
                  ${profileOpen ? "rotate-180" : ""}
                `}
              />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div
                className="
                  absolute left-0 top-full z-[60] mt-3
                  w-[min(320px,calc(100vw-24px))]
                  overflow-hidden rounded-xl
                  border border-border bg-surface
                  shadow-dropdown
                "
              >
                {/* User Information */}
                <div className="border-b border-border p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div
                      className="
                        flex h-11 w-11 shrink-0 items-center justify-center
                        rounded-full bg-primary-light text-primary
                      "
                    >
                      <UserRound size={22} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {user?.username || "المستخدم"}
                      </p>

                      <p className="truncate text-xs text-text-secondary">
                        {user?.email || "لا يوجد بريد إلكتروني"}
                      </p>
                    </div>
                  </div>

                  {userLoading && (
                    <p className="text-xs text-text-muted">
                      جارٍ تحميل بيانات الحساب...
                    </p>
                  )}

                  {profileError && (
                    <p className="text-xs text-danger">
                      {profileError}
                    </p>
                  )}

                  {user && (
                    <div className="space-y-3 rounded-lg bg-background p-3">
                      <div className="flex justify-between gap-2 text-xs">
                        <span className="text-text-muted">
                          رقم المستخدم
                        </span>
                        <span className="font-medium text-foreground">
                          {user.user_id}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2 text-xs">
                        <span className="text-text-muted">
                          رقم الشركة
                        </span>
                        <span className="font-medium text-foreground">
                          {user.company_id}
                        </span>
                      </div>

                      {user.employee_id !== null && (
                        <div className="flex justify-between gap-2 text-xs">
                          <span className="text-text-muted">
                            رقم الموظف
                          </span>
                          <span className="font-medium text-foreground">
                            {user.employee_id}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between gap-2 text-xs">
                        <span className="text-text-muted">
                          حالة الحساب
                        </span>
                        <span
                          className={
                            user.is_active
                              ? "font-medium text-success"
                              : "font-medium text-danger"
                          }
                        >
                          {user.is_active ? "نشط" : "غير نشط"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2 text-xs">
                        <span className="text-text-muted">
                          المصادقة الثنائية
                        </span>
                        <span className="font-medium text-foreground">
                          {user.mfa_enabled
                            ? "مفعّلة"
                            : "غير مفعّلة"}
                        </span>
                      </div>

                      {user.last_login_at && (
                        <div className="flex justify-between gap-2 text-xs">
                          <span className="text-text-muted">
                            آخر تسجيل دخول
                          </span>
                          <span className="font-medium text-foreground">
                            {new Date(
                              user.last_login_at
                            ).toLocaleString("ar")}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Logout */}
                <div className="p-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      flex w-full items-center gap-3
                      rounded-lg px-3 py-2.5
                      text-sm font-medium text-danger
                      transition-colors hover:bg-danger-light
                    "
                  >
                    <LogOut size={18} />
                    تسجيل الخروج
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      <div
        className={`
          absolute inset-x-0 top-full z-30
          overflow-hidden border-b border-border
          bg-surface shadow-dropdown
          transition-all duration-300 ease-in-out
          md:hidden
          ${
            searchOpen
              ? "visible max-h-24 translate-y-0 opacity-100"
              : "invisible max-h-0 -translate-y-2 opacity-0"
          }
        `}
      >
        <div className="px-4 py-4 sm:px-6">
          <div className="relative">
            <Search
              size={19}
              className="
                absolute right-3 top-1/2
                -translate-y-1/2 text-text-muted
              "
            />

            <input
              type="search"
              placeholder="ابحث في النظام..."
              aria-label="البحث في النظام"
              tabIndex={searchOpen ? 0 : -1}
              className="
                h-11 w-full rounded-xl
                border border-border bg-background
                pr-10 pl-4 text-sm text-foreground
                outline-none transition-all
                placeholder:text-text-muted
                focus:border-border-focus
                focus:ring-2 focus:ring-primary/10
              "
            />
          </div>
        </div>
      </div>
    </header>
  );
}

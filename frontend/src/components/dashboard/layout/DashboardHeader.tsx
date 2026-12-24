
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Bell,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { authService } from "@/services/auth.service";
import type { User } from "@/types/auth";

import ProfileModal from "@/components/dashboard/layout/ProfileModal";
import NotificationsModal from "@/components/dashboard/layout/NotificationsModal";

interface DashboardHeaderProps {
  onMenuClick: () => void;
  collapsed: boolean;
}

export default function DashboardHeader({
  onMenuClick,
  collapsed,
}: DashboardHeaderProps) {
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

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

  // Logout
  function handleLogout() {
    setProfileOpen(false);
    router.push("/login");
  }

  // Toggle mobile search
  function handleSearchToggle() {
    setSearchOpen((previous) => !previous);
    setProfileOpen(false);
    setNotificationsOpen(false);
  }

  // Toggle profile modal
  function handleProfileToggle() {
    setProfileOpen((previous) => !previous);
    setSearchOpen(false);
    setNotificationsOpen(false);
  }

  // Toggle notifications modal
  function handleNotificationsToggle() {
    setNotificationsOpen((previous) => !previous);
    setProfileOpen(false);
    setSearchOpen(false);
  }

  return (
    <>
      <header
        dir="rtl"
        className={`
          fixed top-3 left-3 right-3 z-50
          h-[72px]
          rounded-4xl
          border border-border
          bg-surface
          transition-[right] duration-300 ease-in-out
          ${collapsed ? "lg:right-[84px]" : "lg:right-[272px]"}
        `}
      >
        <div
          className="
            relative flex h-full w-full
            items-center justify-between
            gap-1 px-2
            sm:gap-3 sm:px-4
            lg:px-6
          "
        >
          {/* Right: Sidebar Menu */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                setSearchOpen(false);
                setNotificationsOpen(false);
                onMenuClick();
              }}
              aria-label="فتح القائمة الجانبية"
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl text-text-secondary
                outline-none
                transition-colors hover:bg-primary-light
                hover:text-primary
                focus:outline-none
                lg:hidden
              "
            >
              <Menu size={22} />
            </button>
          </div>

          {/* Center: Desktop Search */}
          <div className="mx-3 hidden min-w-0 flex-1 md:block lg:mx-6">
            <div className="relative w-full max-w-2xl">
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
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2 lg:gap-3">

            {/* Mobile Search Button */}
            <button
              type="button"
              onClick={handleSearchToggle}
              aria-label={searchOpen ? "إغلاق البحث" : "فتح البحث"}
              aria-expanded={searchOpen}
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl text-text-secondary
                outline-none
                transition-colors hover:bg-primary-light
                hover:text-primary
                focus:outline-none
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
              onClick={handleNotificationsToggle}
              aria-label="الإشعارات"
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              title="الإشعارات"
              className={`
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl
                outline-none
                transition-colors
                focus:outline-none
                ${
                  notificationsOpen
                    ? "bg-primary-light text-primary"
                    : "text-text-secondary hover:bg-primary-light hover:text-primary"
                }
              `}
            >
              <Bell size={21} />
            </button>

            {/* Divider */}
            <div className="mx-0.5 h-8 w-px shrink-0 bg-border sm:mx-1" />

            {/* User Profile */}
            <button
              type="button"
              onClick={handleProfileToggle}
              aria-label="الملف الشخصي"
              aria-expanded={profileOpen}
              aria-haspopup="dialog"
              className={`
                flex shrink-0 items-center gap-2
                rounded-3xl border border-transparent
                px-2 py-1.5
                outline-none
                transition-colors
                focus:outline-none
                ${
                  profileOpen
                    ? "border-border bg-accent-light"
                    : "bg-accent-light hover:bg-accent-light"
                }
              `}
            >
              {/* Avatar */}
              <div
                className="
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-full bg-surface text-primary
                "
              >
                <UserRound size={19} />
              </div>

              {/* User Information */}
              <div className="hidden min-w-0 text-right sm:block">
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
            </button>
          </div>
        </div>

        {/* Mobile Search Dropdown */}
        <div
          className={`
            absolute inset-x-0 top-full z-30
            overflow-hidden rounded-b-2xl
            border-b border-border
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

      {/* Profile Modal */}
      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        userLoading={userLoading}
        profileError={profileError}
        onLogout={handleLogout}
      />

      {/* Notifications Modal */}
      <NotificationsModal
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </>
  );
}

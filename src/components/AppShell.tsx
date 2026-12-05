"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Bell, Headphones, LogOut, MapPin, User, type LucideIcon } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DemoRoleSwitcher } from "@/components/DemoRoleSwitcher";
import { getPublicAssetPath } from "@/lib/assets";
import type { LanguageMode, UserRole } from "@/types/molbhaav";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface AppShellProps {
  role: UserRole;
  userName: string;
  locationLabel: string;
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  navItems: NavItem[];
  activeScreen: string;
  onSelectScreen: (id: string) => void;
  alertCount?: number;
  onSignOut: () => void;
  children: ReactNode;
}

export function AppShell({
  role,
  userName,
  locationLabel,
  lang,
  onLangChange,
  navItems,
  activeScreen,
  onSelectScreen,
  alertCount = 0,
  onSignOut,
  children,
}: AppShellProps) {
  const roleBadge =
    role === "farmer" ? "Kisan" : role === "buyer" ? "Buyer" : "Admin";

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF9] text-stone-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src={getPublicAssetPath("/biharmol-logo.webp")}
              alt="BiharMol"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl object-contain"
              priority
            />
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[#14532D]">BiharMol</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                {roleBadge}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
              <span>{locationLabel}</span>
            </div>

            <DemoRoleSwitcher />
            <LanguageSwitcher lang={lang} onChange={onLangChange} />

            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {alertCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-stone-950 tabular-nums">
                  {alertCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectScreen("profile")}
              aria-label="Open Profile"
              className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1.5 pr-3 hover:border-[#15803D] sm:inline-flex"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-[#15803D]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-stone-800">{userName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Body: Left Sidebar + Focused Screen Content */}
      <div className="flex flex-1 flex-col md:flex-row">
        <aside
          aria-label="Panel Navigation"
          className="flex flex-row justify-between overflow-x-auto border-b border-stone-200 bg-white p-2 md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r md:p-4"
        >
          <nav className="flex flex-row gap-1 md:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScreen(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                    isActive
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom of Left Sidebar: Support + Sign Out */}
          <div className="flex shrink-0 items-center gap-2 md:mt-6 md:flex-col md:items-stretch md:border-t md:border-stone-100 md:pt-4">
            <div className="hidden items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-600 md:flex">
              <Headphones className="h-4 w-4 text-stone-500" aria-hidden="true" />
              <span>Support · FPO Helpdesk</span>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{lang === "hindi" ? "साइन आउट" : "Sign Out"}</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

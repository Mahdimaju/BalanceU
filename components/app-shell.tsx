"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BalanceMark,
  CampusIcon,
  MessageIcon,
  MoonIcon,
  PriorityIcon,
  RadarIcon,
  ScaleTradeoffIcon,
  SidebarToggleIcon,
  SunIcon,
} from "./icons";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  group: "pantau" | "langkah";
  icon: typeof RadarIcon;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Beranda Radar",
    shortLabel: "Radar",
    group: "pantau",
    icon: RadarIcon,
  },
  {
    href: "/prioritas",
    label: "Prioritas Krisis",
    shortLabel: "Prioritas",
    group: "pantau",
    icon: PriorityIcon,
  },
  {
    href: "/negosiasi",
    label: "Templat Negosiasi",
    shortLabel: "Negosiasi",
    group: "langkah",
    icon: MessageIcon,
  },
  {
    href: "/simulasi",
    label: "Simulasi Tradeoff",
    shortLabel: "Simulasi",
    group: "langkah",
    icon: ScaleTradeoffIcon,
  },
  {
    href: "/kampus",
    label: "Dukungan Kampus",
    shortLabel: "Kampus",
    group: "langkah",
    icon: CampusIcon,
  },
];

interface AppShellProps {
  children: ReactNode;
  pageTitle: string;
  pageSubtitle: string;
  isSimulation?: boolean;
  onResetSimulation?: () => void;
  simulationBusy?: boolean;
}

const THEME_EVENT = "balanceu-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getThemeServerSnapshot(): "light" | "dark" {
  return "light";
}

export function AppShell({
  children,
  pageTitle,
  pageSubtitle,
  isSimulation = false,
  onResetSimulation,
  simulationBusy = false,
}: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("balanceu-theme", next);
    } catch {
      // ignore storage errors in private mode
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const pantauItems = NAV_ITEMS.filter((i) => i.group === "pantau");
  const langkahItems = NAV_ITEMS.filter((i) => i.group === "langkah");

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi desktop BalanceU"
        className={`no-print hidden md:flex md:flex-col shrink-0 border-r sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? "w-[78px]" : "w-[248px]"
        }`}
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-default)",
        }}
      >
        <div
          className="flex items-center justify-between gap-2 px-4 py-4 border-b"
          style={{ borderColor: "var(--border-default)" }}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 min-h-[44px] rounded-lg px-1"
            aria-label="BalanceU Beranda"
          >
            <BalanceMark size={30} className="shrink-0" />
            {!collapsed && (
              <span className="text-lg font-extrabold tracking-tight">
                BalanceU
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas bilah samping" : "Ringkas bilah samping"}
            title={collapsed ? "Perluas menu" : "Ringkas menu"}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border transition-colors"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
            }}
          >
            <SidebarToggleIcon size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Menu utama">
          <div>
            {!collapsed && (
              <p
                className="px-3 mb-2 text-xs font-bold"
                style={{ color: "var(--text-muted)" }}
              >
                Pantau Energi
              </p>
            )}
            <ul className="space-y-1.5">
              {pantauItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`relative flex items-center gap-3 min-h-[44px] rounded-xl px-3 py-2 text-sm transition-colors ${
                        collapsed ? "justify-center" : ""
                      } ${active ? "font-bold" : "font-medium"}`}
                      style={{
                        backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                        color: active ? "var(--text-primary)" : "var(--text-muted)",
                        border: active
                          ? "1px solid var(--border-strong)"
                          : "1px solid transparent",
                      }}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                          style={{ backgroundColor: "var(--accent-primary)" }}
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        size={20}
                        className="shrink-0"
                        style={{
                          color: active ? "var(--accent-primary)" : "currentColor",
                        }}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            {!collapsed && (
              <p
                className="px-3 mb-2 text-xs font-bold"
                style={{ color: "var(--text-muted)" }}
              >
                Ambil Langkah
              </p>
            )}
            <ul className="space-y-1.5">
              {langkahItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      title={collapsed ? item.label : undefined}
                      className={`relative flex items-center gap-3 min-h-[44px] rounded-xl px-3 py-2 text-sm transition-colors ${
                        collapsed ? "justify-center" : ""
                      } ${active ? "font-bold" : "font-medium"}`}
                      style={{
                        backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                        color: active ? "var(--text-primary)" : "var(--text-muted)",
                        border: active
                          ? "1px solid var(--border-strong)"
                          : "1px solid transparent",
                      }}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                          style={{ backgroundColor: "var(--accent-primary)" }}
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        size={20}
                        className="shrink-0"
                        style={{
                          color: active ? "var(--accent-primary)" : "currentColor",
                        }}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div
          className="p-3 border-t"
          style={{ borderColor: "var(--border-default)" }}
        >
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={
              theme === "dark" ? "Ubah ke Mode Cerah" : "Ubah ke Mode Malam"
            }
            className={`w-full min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold flex items-center gap-2.5 border transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
            }}
          >
            {theme === "dark" ? (
              <SunIcon size={18} />
            ) : (
              <MoonIcon size={18} />
            )}
            {!collapsed && (
              <span>
                {theme === "dark" ? "Mode Cerah" : "Mode Malam"}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="no-print sticky top-0 z-30 border-b px-4 md:px-8 py-3.5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/"
                className="md:hidden inline-flex items-center gap-2 min-h-[44px] shrink-0"
                aria-label="BalanceU Beranda"
              >
                <BalanceMark size={28} />
              </Link>
              <div className="min-w-0">
                <h1 className="page-title truncate">{pageTitle}</h1>
                <p
                  className="text-xs sm:text-sm truncate"
                  style={{ color: "var(--text-muted)" }}
                >
                  {pageSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={theme === "dark"}
                aria-label={
                  theme === "dark" ? "Ubah ke Mode Cerah" : "Ubah ke Mode Malam"
                }
                className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                {theme === "dark" ? (
                  <SunIcon size={18} />
                ) : (
                  <MoonIcon size={18} />
                )}
              </button>
            </div>
          </div>

          {isSimulation && (
            <div
              className="max-w-6xl mx-auto mt-3 px-3.5 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm border"
              style={{
                backgroundColor: "var(--accent-amber-soft)",
                color: "var(--accent-amber-soft-fg)",
                borderColor: "var(--accent-amber)",
              }}
            >
              <p className="font-semibold">
                Mode Simulasi aktif: menampilkan studi kasus Raka Pratama (22 SKS, HIMA, 2 klien UMKM) dari PRD.
              </p>
              {onResetSimulation && (
                <button
                  type="button"
                  onClick={onResetSimulation}
                  disabled={simulationBusy}
                  className="min-h-[36px] px-3 py-1 rounded-lg font-bold border"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-primary)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  {simulationBusy ? "Mengatur ulang..." : "Mulai Data Kosong"}
                </button>
              )}
            </div>
          )}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 pb-28 md:pb-12 space-y-6 md:space-y-8"
        >
          {children}
        </main>

        <footer
          className="no-print border-t px-4 md:px-8 py-4 mb-20 md:mb-0 text-xs"
          style={{
            borderColor: "var(--border-default)",
            color: "var(--text-muted)",
          }}
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
              BalanceU
            </p>
            <p>
              Jaga kapasitas mingguan, tidur cukup, dan berani menetapkan batas sehat.
            </p>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi utama ponsel"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-1 pt-1"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-default)",
          paddingBottom: "max(0.35rem, env(safe-area-inset-bottom))",
        }}
      >
        <ul className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="relative flex flex-col items-center justify-center min-h-[52px] rounded-xl px-1 py-1 text-[11px] leading-tight transition-colors"
                  style={{
                    color: active ? "var(--accent-primary)" : "var(--text-muted)",
                    fontWeight: active ? 800 : 600,
                    backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                  }}
                >
                  {active && (
                    <span
                      className="absolute top-0 left-3 right-3 h-0.5 rounded-full"
                      style={{ backgroundColor: "var(--accent-primary)" }}
                      aria-hidden="true"
                    />
                  )}
                  <Icon size={19} />
                  <span className="mt-1 truncate max-w-full">
                    {item.shortLabel}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

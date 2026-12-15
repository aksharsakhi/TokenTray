import React from "react";
import { Calendar, Layers, Settings } from "lucide-react";
import { Account, Provider, ProviderFilter } from "../types/account";
import { SummaryStats } from "../hooks/useTokenTray";
import { PROVIDERS } from "../utils/presets";
import { ProviderIcon } from "./ProviderIcon";

export type StatusViewFilter = "all" | "ready" | "cooling";
export type ActivePage = "accounts" | "calendar" | "settings";

interface SidebarProps {
  accounts: Account[];
  stats: SummaryStats;
  activePage: ActivePage;
  providerFilter: ProviderFilter;
  statusFilter: StatusViewFilter;
  onSelectProvider: (filter: ProviderFilter) => void;
  onSelectStatus: (status: StatusViewFilter) => void;
  onOpenCalendar: () => void;
  onOpenSettings: () => void;
  isMacOS: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  accounts,
  stats,
  activePage,
  providerFilter,
  statusFilter,
  onSelectProvider,
  onSelectStatus,
  onOpenCalendar,
  onOpenSettings,
  isMacOS,
}) => {
  const providerCounts = React.useMemo(() => {
    const counts = {} as Record<Provider, number>;
    for (const p of PROVIDERS) counts[p] = 0;
    for (const acc of accounts) {
      counts[acc.provider] = (counts[acc.provider] ?? 0) + 1;
    }
    return counts;
  }, [accounts]);

  return (
    <aside
      aria-label="Sidebar navigation"
      className="apple-sidebar w-[224px] shrink-0 border-r border-[var(--border-hairline)] flex flex-col select-none"
    >
      {/* Top Window Drag Area (clears macOS traffic lights) */}
      <div
        data-tauri-drag-region
        className={`shrink-0 ${isMacOS ? "h-[52px]" : "h-[16px]"}`}
      />

      <div className="flex-1 overflow-y-auto px-2.5 pb-4 flex flex-col gap-5">
        {/* Overview */}
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            Overview
          </div>
          <nav
            className="flex flex-col gap-0.5"
            role="tablist"
            aria-label="Account views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={
                activePage === "accounts" &&
                providerFilter === "All" &&
                statusFilter === "all"
              }
              onClick={() => {
                onSelectProvider("All");
                onSelectStatus("all");
              }}
              className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                activePage === "accounts" &&
                providerFilter === "All" &&
                statusFilter === "all"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                activePage === "accounts" &&
                providerFilter === "All" &&
                statusFilter === "all"
                  ? {
                      backgroundColor: "var(--bg-sidebar-active)",
                      color: "var(--accent)",
                    }
                  : undefined
              }
            >
              <span className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">All</span>
              </span>
              <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
                {accounts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectProvider("All");
                onSelectStatus("ready");
              }}
              className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                activePage === "accounts" && statusFilter === "ready"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                activePage === "accounts" && statusFilter === "ready"
                  ? {
                      backgroundColor: "var(--bg-sidebar-active)",
                      color: "var(--accent)",
                    }
                  : undefined
              }
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full mx-[3px] shrink-0"
                  style={{ backgroundColor: "var(--status-ready-dot)" }}
                  aria-hidden="true"
                />
                <span className="truncate">Ready Now</span>
              </span>
              <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
                {stats.availableCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectProvider("All");
                onSelectStatus("cooling");
              }}
              className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                activePage === "accounts" && statusFilter === "cooling"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                activePage === "accounts" && statusFilter === "cooling"
                  ? {
                      backgroundColor: "var(--bg-sidebar-active)",
                      color: "var(--accent)",
                    }
                  : undefined
              }
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full mx-[3px] shrink-0"
                  style={{ backgroundColor: "var(--status-cooling-dot)" }}
                  aria-hidden="true"
                />
                <span className="truncate">Cooling Down</span>
              </span>
              <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
                {stats.coolingCount + stats.weeklyCapCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCalendar}
              className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                activePage === "calendar"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                activePage === "calendar"
                  ? {
                      backgroundColor: "var(--bg-sidebar-active)",
                      color: "var(--accent)",
                    }
                  : undefined
              }
            >
              <span className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Calendar</span>
              </span>
              <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
                {stats.coolingCount + stats.weeklyCapCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Providers */}
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            Providers
          </div>
          <nav
            className="flex flex-col gap-0.5"
            role="tablist"
            aria-label="Filter by AI provider"
          >
            {PROVIDERS.map((provider) => {
              const selected =
                activePage === "accounts" && providerFilter === provider;
              const count = providerCounts[provider] ?? 0;
              return (
                <button
                  key={provider}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectStatus("all");
                    onSelectProvider(provider);
                  }}
                  className={`apple-press w-full flex items-center justify-between px-2.5 py-[5.5px] rounded-[7px] text-[12.5px] cursor-pointer ${
                    selected
                      ? "font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
                  }`}
                  style={
                    selected
                      ? { backgroundColor: "var(--bg-sidebar-active)" }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <ProviderIcon provider={provider} size="md" />
                    <span className="truncate">{provider}</span>
                  </span>
                  <span
                    className={`tabular-nums text-[11.5px] ${
                      count > 0
                        ? "text-[var(--text-secondary)]"
                        : "text-[var(--text-tertiary)] opacity-55"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* System / Settings */}
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            System
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className={`apple-press w-full flex items-center gap-2 px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
              activePage === "settings"
                ? "font-medium"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
            }`}
            style={
              activePage === "settings"
                ? {
                    backgroundColor: "var(--bg-sidebar-active)",
                    color: "var(--accent)",
                  }
                : undefined
            }
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

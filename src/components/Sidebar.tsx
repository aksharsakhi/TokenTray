import React from "react";
import { Layers } from "lucide-react";
import { Account, Provider, ProviderFilter } from "../types/account";
import { SummaryStats } from "../hooks/useTokenTray";
import { ProviderIcon } from "./ProviderIcon";

export type StatusViewFilter = "all" | "ready" | "cooling";

interface SidebarProps {
  accounts: Account[];
  stats: SummaryStats;
  providerFilter: ProviderFilter;
  statusFilter: StatusViewFilter;
  onSelectProvider: (filter: ProviderFilter) => void;
  onSelectStatus: (status: StatusViewFilter) => void;
  isMacOS: boolean;
}

const PROVIDER_ITEMS: Provider[] = [
  "Gemini",
  "Claude",
  "ChatGPT / Codex",
  "Custom",
];

export const Sidebar: React.FC<SidebarProps> = ({
  accounts,
  stats,
  providerFilter,
  statusFilter,
  onSelectProvider,
  onSelectStatus,
  isMacOS,
}) => {
  const providerCounts = React.useMemo(() => {
    const counts: Record<Provider, number> = {
      Gemini: 0,
      Claude: 0,
      "ChatGPT / Codex": 0,
      Custom: 0,
    };
    for (const acc of accounts) {
      counts[acc.provider] = (counts[acc.provider] ?? 0) + 1;
    }
    return counts;
  }, [accounts]);

  return (
    <aside
      aria-label="Sidebar navigation"
      className="apple-sidebar w-[216px] shrink-0 border-r border-[var(--border-hairline)] flex flex-col select-none"
    >
      {/* Top Window Drag Area (clears macOS traffic lights) */}
      <div
        data-tauri-drag-region
        className={`shrink-0 ${isMacOS ? "h-[52px]" : "h-[16px]"}`}
      />

      <div className="flex-1 overflow-y-auto px-2.5 pb-4 flex flex-col gap-5">
        {/* Library / Overview */}
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            Overview
          </div>
          <nav className="flex flex-col gap-0.5" role="tablist" aria-label="Account views">
            <button
              type="button"
              role="tab"
              aria-selected={providerFilter === "All" && statusFilter === "all"}
              onClick={() => {
                onSelectProvider("All");
                onSelectStatus("all");
              }}
              className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                providerFilter === "All" && statusFilter === "all"
                  ? "font-medium text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                providerFilter === "All" && statusFilter === "all"
                  ? { backgroundColor: "var(--bg-sidebar-active)", color: "var(--accent)" }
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
                statusFilter === "ready"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                statusFilter === "ready"
                  ? { backgroundColor: "var(--bg-sidebar-active)", color: "var(--accent)" }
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
                statusFilter === "cooling"
                  ? "font-medium"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
              }`}
              style={
                statusFilter === "cooling"
                  ? { backgroundColor: "var(--bg-sidebar-active)", color: "var(--accent)" }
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
          </nav>
        </div>

        {/* Providers */}
        <div>
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-tertiary)]">
            Providers
          </div>
          <nav className="flex flex-col gap-0.5" role="tablist" aria-label="Filter by AI provider">
            {PROVIDER_ITEMS.map((provider) => {
              const selected = providerFilter === provider;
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
                  className={`apple-press w-full flex items-center justify-between px-2.5 py-[6px] rounded-[7px] text-[13px] cursor-pointer ${
                    selected
                      ? "font-medium"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-sidebar-hover)]"
                  }`}
                  style={
                    selected
                      ? { backgroundColor: "var(--bg-sidebar-active)", color: "var(--accent)" }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <ProviderIcon provider={provider} size="md" />
                    <span className="truncate">{provider}</span>
                  </span>
                  <span className="tabular-nums text-[12px] text-[var(--text-tertiary)]">
                    {providerCounts[provider]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
};

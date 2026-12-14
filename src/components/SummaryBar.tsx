import React from "react";
import { Account, ProviderFilter } from "../types/account";
import { SummaryStats } from "../hooks/useTokenTray";
import { formatCompactDuration } from "../utils/time";
import { ProviderIcon } from "./ProviderIcon";

interface SummaryBarProps {
  stats: SummaryStats;
  accounts: Account[];
  filter: ProviderFilter;
  onFilterChange: (filter: ProviderFilter) => void;
}

const FILTERS: ProviderFilter[] = [
  "All",
  "Gemini",
  "Claude",
  "ChatGPT / Codex",
  "Custom",
];

export const SummaryBar: React.FC<SummaryBarProps> = ({
  stats,
  accounts,
  filter,
  onFilterChange,
}) => {
  const providerCounts = React.useMemo(() => {
    const counts: Record<ProviderFilter, number> = {
      All: accounts.length,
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
    <section
      aria-label="Account summary and filters"
      className="flex flex-col gap-3 pb-4"
    >
      {/* Compact metrics strip */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 rounded-[12px] overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {/* Ready count */}
        <div className="flex items-center justify-between px-4 py-3 border-b sm:border-b-0 sm:border-r border-[var(--border-hairline)]">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: "var(--status-ready-dot)" }}
              aria-hidden="true"
            />
            <div>
              <div className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.04em]">
                Ready Now
              </div>
              <div className="text-[12px] text-[var(--text-secondary)]">
                {stats.inUseCount > 0
                  ? `${stats.inUseCount} active · ${stats.readyCount} standby`
                  : "Available to switch"}
              </div>
            </div>
          </div>
          <span
            className="text-[22px] font-semibold tracking-tight tabular-nums"
            style={{ color: "var(--text-primary)" }}
          >
            {stats.availableCount}
          </span>
        </div>

        {/* Cooling down count */}
        <div className="flex items-center justify-between px-4 py-3 border-b sm:border-b-0 sm:border-r border-[var(--border-hairline)]">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor:
                  stats.weeklyCapCount > 0 && stats.coolingCount === 0
                    ? "var(--status-weekly-dot)"
                    : "var(--status-cooling-dot)",
              }}
              aria-hidden="true"
            />
            <div>
              <div className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.04em]">
                Cooling Down
              </div>
              <div className="text-[12px] text-[var(--text-secondary)]">
                {stats.weeklyCapCount > 0
                  ? `${stats.weeklyCapCount} weekly cap hit`
                  : "Session timers active"}
              </div>
            </div>
          </div>
          <span
            className="text-[22px] font-semibold tracking-tight tabular-nums"
            style={{ color: "var(--text-primary)" }}
          >
            {stats.coolingCount + stats.weeklyCapCount}
          </span>
        </div>

        {/* Next reset */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.04em]">
              Next Reset
            </div>
            {stats.nextResetAccount && stats.nextResetMsRemaining !== null ? (
              <div className="text-[13px] font-medium text-[var(--text-primary)] truncate mt-0.5">
                <span className="truncate">
                  {stats.nextResetAccount.label}
                </span>{" "}
                <span className="text-[var(--text-tertiary)] font-normal">
                  ready in{" "}
                </span>
                <span
                  className="font-mono-tabular font-semibold"
                  style={{ color: "var(--status-cooling)" }}
                >
                  {formatCompactDuration(stats.nextResetMsRemaining)}
                </span>
              </div>
            ) : (
              <div className="text-[13px] text-[var(--text-tertiary)] mt-0.5">
                {stats.totalCount === 0
                  ? "No accounts tracked"
                  : "All accounts ready"}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Segmented Provider Filter Pills */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div
          role="tablist"
          aria-label="Filter by AI provider"
          className="inline-flex items-center p-[3px] rounded-[9px] gap-0.5 overflow-x-auto max-w-full"
          style={{ backgroundColor: "var(--bg-segment)" }}
        >
          {FILTERS.map((item) => {
            const selected = filter === item;
            const count = providerCounts[item];
            return (
              <button
                key={item}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => onFilterChange(item)}
                className={`apple-press px-3 py-1.5 rounded-[7px] text-[12px] font-medium whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  selected
                    ? "text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                }`}
                style={
                  selected
                    ? { backgroundColor: "var(--bg-segment-active)" }
                    : undefined
                }
              >
                {item !== "All" && <ProviderIcon provider={item} size="sm" />}
                <span>{item}</span>
                <span
                  className={`tabular-nums text-[11px] px-1.5 py-0.2 rounded-full ${
                    selected
                      ? "bg-[var(--bg-segment)] text-[var(--text-secondary)]"
                      : "text-[var(--text-tertiary)]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[12px] text-[var(--text-tertiary)] hidden md:block">
          Sorted: In Use → Ready → Soonest Reset
        </div>
      </div>
    </section>
  );
};

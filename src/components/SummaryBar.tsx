import React from "react";
import { SummaryStats } from "../hooks/useTokenTray";
import { formatCompactDuration } from "../utils/time";

interface SummaryBarProps {
  stats: SummaryStats;
}

export const SummaryBar: React.FC<SummaryBarProps> = ({ stats }) => {
  return (
    <div
      aria-label="Live status summary"
      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5"
    >
      {/* Cell 1: Available */}
      <div
        className="rounded-[12px] px-3.5 py-2.5 flex items-center justify-between border border-[var(--border-hairline)]"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: "var(--status-ready-dot)" }}
              aria-hidden="true"
            />
            <span>Available</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums leading-none">
              {stats.availableCount}
            </span>
            <span className="text-[11.5px] text-[var(--text-secondary)] truncate tabular-nums">
              {stats.inUseCount > 0
                ? `${stats.inUseCount} active now`
                : `of ${stats.totalCount} total`}
            </span>
          </div>
        </div>
      </div>

      {/* Cell 2: Cooldown */}
      <div
        className="rounded-[12px] px-3.5 py-2.5 flex items-center justify-between border border-[var(--border-hairline)]"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: "var(--status-cooling-dot)" }}
              aria-hidden="true"
            />
            <span>On Cooldown</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums leading-none">
              {stats.coolingCount + stats.weeklyCapCount}
            </span>
            <span className="text-[11.5px] text-[var(--text-secondary)] truncate tabular-nums">
              {stats.weeklyCapCount > 0
                ? `${stats.coolingCount} session · ${stats.weeklyCapCount} weekly`
                : stats.coolingCount > 0
                ? "session cooling"
                : "none locked"}
            </span>
          </div>
        </div>
      </div>

      {/* Cell 3: Next Reset */}
      <div
        className="rounded-[12px] px-3.5 py-2.5 flex items-center justify-between border border-[var(--border-hairline)]"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="min-w-0 w-full">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: stats.nextResetAccount
                  ? stats.nextResetIsCooldown
                    ? "var(--status-cooling-dot)"
                    : "var(--accent)"
                  : "var(--status-ready-dot)",
              }}
              aria-hidden="true"
            />
            <span>{stats.nextResetIsCooldown ? "Next Unlock" : "Next Reset"}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2 min-w-0">
            {stats.nextResetAccount && stats.nextResetMsRemaining !== null ? (
              <>
                <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                  {stats.nextResetAccount.label}
                </span>
                <span
                  className="font-mono-tabular text-[13px] font-semibold shrink-0"
                  style={{
                    color: stats.nextResetIsCooldown
                      ? "var(--status-cooling)"
                      : "var(--status-in-use)",
                  }}
                >
                  {formatCompactDuration(stats.nextResetMsRemaining)}
                </span>
              </>
            ) : (
              <span className="text-[12.5px] text-[var(--text-tertiary)] truncate">
                {stats.totalCount === 0
                  ? "No accounts added"
                  : "All windows idle"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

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
      className="flex items-center justify-between gap-3 flex-wrap text-[12px] text-[var(--text-secondary)] pb-3.5"
    >
      <div className="flex items-center gap-4 flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: "var(--status-ready-dot)" }}
            aria-hidden="true"
          />
          <span className="font-medium text-[var(--text-primary)] tabular-nums">
            {stats.availableCount} Ready
          </span>
          {stats.inUseCount > 0 && (
            <span className="text-[var(--text-tertiary)] tabular-nums">
              ({stats.inUseCount} in use)
            </span>
          )}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: "var(--status-cooling-dot)" }}
            aria-hidden="true"
          />
          <span className="tabular-nums">
            {stats.coolingCount} Cooling
          </span>
        </span>

        {stats.weeklyCapCount > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "var(--status-weekly-dot)" }}
              aria-hidden="true"
            />
            <span className="tabular-nums">
              {stats.weeklyCapCount} Weekly Cap
            </span>
          </span>
        )}
      </div>

      <div className="text-[12px]">
        {stats.nextResetAccount && stats.nextResetMsRemaining !== null ? (
          <span className="text-[var(--text-tertiary)]">
            Next:{" "}
            <span className="text-[var(--text-primary)] font-medium">
              {stats.nextResetAccount.label}
            </span>{" "}
            in{" "}
            <span
              className="font-mono-tabular font-semibold"
              style={{ color: "var(--status-cooling)" }}
            >
              {formatCompactDuration(stats.nextResetMsRemaining)}
            </span>
          </span>
        ) : (
          <span className="text-[var(--text-tertiary)]">
            {stats.totalCount === 0
              ? "No accounts configured"
              : "All accounts ready"}
          </span>
        )}
      </div>
    </div>
  );
};

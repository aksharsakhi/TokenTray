import React, { useState } from "react";
import { Check, Copy, Pencil, RotateCcw } from "lucide-react";
import { Account, AccountStatus } from "../types/account";
import {
  computeProgressPercent,
  deriveAccountStatus,
  formatCompactDuration,
  formatCountdown,
  formatResetClockTime,
} from "../utils/time";
import { LimitHitPopover } from "./LimitHitPopover";
import { ProviderIcon } from "./ProviderIcon";

interface AccountRowProps {
  account: Account;
  nowMs: number;
  popoverPlacement?: "top" | "bottom";
  isPopoverOpen: boolean;
  onTogglePopover: () => void;
  onClosePopover: () => void;
  onToggleInUse: (id: string) => void;
  onStartSessionCooldown: (id: string, resetAt: Date) => void;
  onStartWeeklyCooldown: (id: string, resetAt: Date) => void;
  onResetNow: (id: string) => void;
  onEdit: (account: Account) => void;
}

const STATUS_META: Record<
  AccountStatus,
  { label: string; colorVar: string; dotVar: string; bgVar: string }
> = {
  in_use: {
    label: "In Use",
    colorVar: "var(--status-in-use)",
    dotVar: "var(--status-in-use-dot)",
    bgVar: "var(--status-in-use-bg)",
  },
  ready: {
    label: "Ready",
    colorVar: "var(--status-ready)",
    dotVar: "var(--status-ready-dot)",
    bgVar: "var(--status-ready-bg)",
  },
  cooling_down: {
    label: "Cooling Down",
    colorVar: "var(--status-cooling)",
    dotVar: "var(--status-cooling-dot)",
    bgVar: "var(--status-cooling-bg)",
  },
  weekly_cap: {
    label: "Weekly Cap",
    colorVar: "var(--status-weekly)",
    dotVar: "var(--status-weekly-dot)",
    bgVar: "var(--status-weekly-bg)",
  },
};

function formatWindowShortLabel(minutes: number): string {
  if (minutes >= 1440 && minutes % 1440 === 0) {
    return `${minutes / 1440}d`;
  }
  if (minutes % 60 === 0) {
    return `${minutes / 60}h`;
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h${m}m` : `${m}m`;
}

export const AccountRow: React.FC<AccountRowProps> = ({
  account,
  nowMs,
  popoverPlacement = "bottom",
  isPopoverOpen,
  onTogglePopover,
  onClosePopover,
  onToggleInUse,
  onStartSessionCooldown,
  onStartWeeklyCooldown,
  onResetNow,
  onEdit,
}) => {
  const [copied, setCopied] = useState(false);

  const status = deriveAccountStatus(account, nowMs);
  const meta = STATUS_META[status];

  const sessionResetAt = account.sessionWindow.resetAt;
  const sessionActive =
    account.sessionWindow.enabled &&
    !!sessionResetAt &&
    Date.parse(sessionResetAt) > nowMs;
  const sessionMsRemaining = sessionActive && sessionResetAt
    ? Math.max(0, Date.parse(sessionResetAt) - nowMs)
    : 0;
  const sessionProgress = sessionActive && sessionResetAt
    ? computeProgressPercent(
        account.sessionWindow.startedAt,
        sessionResetAt,
        account.sessionWindow.durationMinutes,
        nowMs
      )
    : 100;

  const weeklyResetAt = account.weeklyWindow.resetAt;
  const weeklyDays = account.weeklyWindow.durationDays ?? 7;
  const weeklyActive =
    account.weeklyWindow.enabled &&
    !!weeklyResetAt &&
    Date.parse(weeklyResetAt) > nowMs;
  const weeklyMsRemaining = weeklyActive && weeklyResetAt
    ? Math.max(0, Date.parse(weeklyResetAt) - nowMs)
    : 0;
  const weeklyProgress = weeklyActive && weeklyResetAt
    ? computeProgressPercent(
        account.weeklyWindow.startedAt,
        weeklyResetAt,
        weeklyDays * 24 * 60,
        nowMs
      )
    : 100;

  const hasAnyActiveCooldown = sessionActive || weeklyActive;

  const handleCopyLabel = async () => {
    try {
      await navigator.clipboard.writeText(account.label);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      role="listitem"
      aria-label={`${account.label} (${account.provider} ${account.planTier})`}
      className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 transition-colors duration-100 hover:bg-[var(--bg-surface-hover)]"
    >
      {/* Left: Provider Logo + Status Dot + Identity */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className="relative w-9 h-9 rounded-[9px] flex items-center justify-center shrink-0 border border-[var(--border-hairline)]"
          style={{ backgroundColor: "var(--bg-surface-secondary)" }}
        >
          <ProviderIcon provider={account.provider} size="lg" />
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[var(--bg-surface)]"
            style={{ backgroundColor: meta.dotVar }}
            title={meta.label}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyLabel}
              title="Click to copy account"
              className="apple-press inline-flex items-center gap-1.5 min-w-0 text-left rounded-[5px] -ml-1 px-1 py-0.5 hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
            >
              <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] truncate">
                {account.label}
              </span>
              {copied ? (
                <span
                  className="inline-flex items-center gap-0.5 text-[11px] font-medium shrink-0"
                  style={{ color: "var(--status-ready)" }}
                >
                  <Check className="w-3 h-3" />
                  Copied
                </span>
              ) : (
                <Copy className="w-3 h-3 text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0" />
              )}
            </button>

            <span
              className="inline-flex items-center px-1.5 py-[1px] rounded-[5px] text-[10.5px] font-semibold shrink-0"
              style={{
                backgroundColor: meta.bgVar,
                color: meta.colorVar,
              }}
            >
              {meta.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-tertiary)] truncate mt-0.5">
            <span className="text-[var(--text-secondary)] font-medium">
              {account.planTier}
            </span>
            {account.profileHint && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-secondary)] truncate">
                  {account.profileHint}
                </span>
              </>
            )}
            {account.creditsNote && (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ color: "var(--accent)" }} className="truncate">
                  {account.creditsNote}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Middle: Dual Limits Readout (5h Session + Weekly Cap shown clearly) */}
      <div className="flex items-center gap-2 flex-wrap sm:justify-end">
        {account.sessionWindow.enabled && (
          <div
            className="flex flex-col justify-center min-w-[106px] px-2.5 py-1.5 rounded-[8px] border border-[var(--border-hairline)]"
            style={{
              backgroundColor: sessionActive
                ? "var(--status-cooling-bg)"
                : "var(--bg-surface-secondary)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                {formatWindowShortLabel(account.sessionWindow.durationMinutes)} Limit
              </span>
              {sessionActive ? (
                <span
                  className="font-mono-tabular text-[11.5px] font-semibold"
                  style={{ color: "var(--status-cooling)" }}
                >
                  {formatCountdown(sessionMsRemaining)}
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-medium"
                  style={{ color: "var(--status-ready)" }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: "var(--status-ready-dot)" }}
                    aria-hidden="true"
                  />
                  Ready
                </span>
              )}
            </div>
            {sessionActive && sessionResetAt ? (
              <>
                <div className="text-[10.5px] text-[var(--text-secondary)] mt-0.5">
                  {formatResetClockTime(sessionResetAt, nowMs)}
                </div>
                <div
                  className="w-full h-[2.5px] rounded-full overflow-hidden mt-1"
                  style={{ backgroundColor: "var(--bg-segment)" }}
                  role="progressbar"
                  aria-valuenow={Math.round(sessionProgress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-linear"
                    style={{
                      width: `${sessionProgress}%`,
                      backgroundColor: "var(--status-cooling-dot)",
                    }}
                  />
                </div>
              </>
            ) : null}
          </div>
        )}

        {account.weeklyWindow.enabled && (
          <div
            className="flex flex-col justify-center min-w-[106px] px-2.5 py-1.5 rounded-[8px] border border-[var(--border-hairline)]"
            style={{
              backgroundColor: weeklyActive
                ? "var(--status-weekly-bg)"
                : "var(--bg-surface-secondary)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                {weeklyDays}d Weekly
              </span>
              {weeklyActive ? (
                <span
                  className="font-mono-tabular text-[11.5px] font-semibold"
                  style={{ color: "var(--status-weekly)" }}
                >
                  {formatCompactDuration(weeklyMsRemaining)}
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-medium"
                  style={{ color: "var(--status-ready)" }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: "var(--status-ready-dot)" }}
                    aria-hidden="true"
                  />
                  Ready
                </span>
              )}
            </div>
            {weeklyActive && weeklyResetAt ? (
              <>
                <div className="text-[10.5px] text-[var(--text-secondary)] mt-0.5">
                  {formatResetClockTime(weeklyResetAt, nowMs)}
                </div>
                <div
                  className="w-full h-[2.5px] rounded-full overflow-hidden mt-1"
                  style={{ backgroundColor: "var(--bg-segment)" }}
                  role="progressbar"
                  aria-valuenow={Math.round(weeklyProgress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-linear"
                    style={{
                      width: `${weeklyProgress}%`,
                      backgroundColor: "var(--status-weekly-dot)",
                    }}
                  />
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* Right: Action Controls */}
      <div className="flex items-center gap-1.5 shrink-0 relative">
        {hasAnyActiveCooldown ? (
          <button
            type="button"
            onClick={() => onResetNow(account.id)}
            className="apple-press inline-flex items-center gap-1 px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Now
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggleInUse(account.id)}
            aria-pressed={status === "in_use"}
            className={`apple-press px-2.5 py-1 rounded-[7px] text-[12px] font-medium cursor-pointer ${
              status === "in_use"
                ? ""
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)]"
            }`}
            style={
              status === "in_use"
                ? {
                    backgroundColor: "var(--status-in-use-bg)",
                    color: "var(--status-in-use)",
                  }
                : undefined
            }
          >
            {status === "in_use" ? "In Use" : "Use"}
          </button>
        )}

        <button
          type="button"
          onClick={onTogglePopover}
          aria-expanded={isPopoverOpen}
          className="apple-press px-2.5 py-1 rounded-[7px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
        >
          Limit Hit
        </button>

        {isPopoverOpen && (
          <LimitHitPopover
            account={account}
            placement={popoverPlacement}
            onClose={onClosePopover}
            onStartSessionCooldown={(date) =>
              onStartSessionCooldown(account.id, date)
            }
            onStartWeeklyCooldown={(date) =>
              onStartWeeklyCooldown(account.id, date)
            }
          />
        )}

        <button
          type="button"
          onClick={() => onEdit(account)}
          title="Edit account"
          aria-label={`Edit ${account.label}`}
          className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] opacity-45 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

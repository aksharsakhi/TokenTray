import React, { useState } from "react";
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Flame,
  Laptop,
  Pencil,
  RotateCcw,
} from "lucide-react";
import { Account, AccountStatus } from "../types/account";
import {
  computeProgressPercent,
  deriveAccountStatus,
  formatCountdown,
  formatResetClockTime,
  getActiveResetAt,
  getActiveStartedAt,
} from "../utils/time";
import { LimitHitPopover } from "./LimitHitPopover";
import { ProviderIcon } from "./ProviderIcon";

interface AccountCardProps {
  account: Account;
  nowMs: number;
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
    label: "Weekly Cap Hit",
    colorVar: "var(--status-weekly)",
    dotVar: "var(--status-weekly-dot)",
    bgVar: "var(--status-weekly-bg)",
  },
};

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  nowMs,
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
  const isCooling = status === "cooling_down" || status === "weekly_cap";

  const activeResetAt = getActiveResetAt(account, nowMs);
  const activeStartedAt = getActiveStartedAt(account, nowMs);

  const msRemaining = activeResetAt
    ? Math.max(0, Date.parse(activeResetAt) - nowMs)
    : 0;

  const progressPct = activeResetAt
    ? computeProgressPercent(
        activeStartedAt,
        activeResetAt,
        status === "weekly_cap"
          ? 7 * 24 * 60
          : account.sessionWindow.durationMinutes,
        nowMs
      )
    : 0;

  const handleCopyLabel = async () => {
    try {
      await navigator.clipboard.writeText(account.label);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <article
      aria-label={`${account.label} (${account.provider} ${account.planTier})`}
      className="relative flex flex-col justify-between rounded-[14px] p-4 transition-shadow duration-150"
      style={{
        backgroundColor: "var(--bg-surface)",
        boxShadow:
          status === "in_use"
            ? "0 0 0 1.5px var(--status-in-use-dot), 0 4px 16px rgba(0, 122, 255, 0.08)"
            : "var(--shadow-card)",
      }}
    >
      {/* Top Row: Provider + Status Pill + Edit */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[11px] font-medium truncate"
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                color: "var(--text-secondary)",
              }}
            >
              <ProviderIcon provider={account.provider} />
              <span className="truncate">
                {account.provider} · {account.planTier}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: meta.bgVar,
                color: meta.colorVar,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: meta.dotVar }}
                aria-hidden="true"
              />
              {meta.label}
            </span>

            <button
              type="button"
              onClick={() => onEdit(account)}
              title="Edit account"
              aria-label={`Edit ${account.label}`}
              className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Identity: Label with 1-click Copy */}
        <div className="flex items-center gap-1.5 mb-2">
          <button
            type="button"
            onClick={handleCopyLabel}
            title="Click to copy account label"
            className="apple-press group flex items-center gap-1.5 min-w-0 text-left rounded-[6px] -ml-1 px-1 py-0.5 hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
          >
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] truncate">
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
              <Copy className="w-3.5 h-3.5 text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0" />
            )}
          </button>
        </div>

        {/* Prominent Profile Hint + Credits Note */}
        <div className="flex items-center flex-wrap gap-1.5 mb-3.5 min-h-[24px]">
          {account.profileHint ? (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border border-[var(--border-hairline)]"
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                color: "var(--text-primary)",
              }}
            >
              <Laptop
                className="w-3 h-3 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
              {account.profileHint}
            </span>
          ) : (
            <span className="text-[11px] text-[var(--text-tertiary)]">
              No browser profile set
            </span>
          )}

          {account.creditsNote && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-tint)",
                color: "var(--accent)",
              }}
            >
              {account.creditsNote}
            </span>
          )}

          <span
            title={
              account.notifyOnReset
                ? "Notification enabled on reset"
                : "Notification muted"
            }
            className="ml-auto text-[var(--text-tertiary)]"
            aria-label={
              account.notifyOnReset
                ? "Notifications enabled"
                : "Notifications disabled"
            }
          >
            {account.notifyOnReset ? (
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <BellOff className="w-3.5 h-3.5 opacity-55" aria-hidden="true" />
            )}
          </span>
        </div>
      </div>

      {/* Bottom Area: Active Countdown OR Ready Controls */}
      <div className="pt-3 border-t border-[var(--border-hairline)]">
        {isCooling && activeResetAt ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <div
                className="font-mono-tabular text-[20px] font-semibold tracking-tight"
                style={{ color: meta.colorVar }}
              >
                {formatCountdown(msRemaining)}
              </div>
              <div className="text-[12px] font-medium text-[var(--text-secondary)]">
                {formatResetClockTime(activeResetAt, nowMs)}
              </div>
            </div>

            {/* Slim elapsed progress bar */}
            <div
              className="w-full h-[4px] rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--bg-segment)" }}
              role="progressbar"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full transition-[width] duration-700 ease-linear"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: meta.dotVar,
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[var(--text-tertiary)]">
                {status === "weekly_cap"
                  ? "Weekly limit active"
                  : `${Math.round(account.sessionWindow.durationMinutes / 60 * 10) / 10}h cooldown`}
              </span>
              <div className="flex items-center gap-1.5 relative">
                <button
                  type="button"
                  onClick={() => onResetNow(account.id)}
                  className="apple-press inline-flex items-center gap-1 px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Now
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 relative">
            <button
              type="button"
              onClick={() => onToggleInUse(account.id)}
              aria-pressed={status === "in_use"}
              className={`apple-press px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium cursor-pointer border ${
                status === "in_use"
                  ? "border-transparent"
                  : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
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
              {status === "in_use" ? "Using Now" : "Mark In Use"}
            </button>

            <button
              type="button"
              onClick={onTogglePopover}
              aria-expanded={isPopoverOpen}
              className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
            >
              <Flame
                className="w-3.5 h-3.5"
                style={{ color: "var(--status-cooling-dot)" }}
              />
              Limit Hit
            </button>

            {isPopoverOpen && (
              <LimitHitPopover
                account={account}
                onClose={onClosePopover}
                onStartSessionCooldown={(date) =>
                  onStartSessionCooldown(account.id, date)
                }
                onStartWeeklyCooldown={(date) =>
                  onStartWeeklyCooldown(account.id, date)
                }
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
};

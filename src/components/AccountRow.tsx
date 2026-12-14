import React, { useState } from "react";
import { Check, Copy, Pencil, RotateCcw } from "lucide-react";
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
          ? (account.weeklyWindow.durationDays ?? 7) * 24 * 60
          : account.sessionWindow.durationMinutes,
        nowMs
      )
    : 0;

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
      className="group relative flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-100 hover:bg-[var(--bg-surface-hover)]"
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

      {/* Right: Countdown OR Action Controls */}
      <div className="flex items-center gap-3 shrink-0">
        {isCooling && activeResetAt ? (
          <div className="flex items-center gap-3.5">
            <div className="text-right">
              <div
                className="font-mono-tabular text-[14px] font-semibold leading-tight"
                style={{ color: meta.colorVar }}
              >
                {formatCountdown(msRemaining)}
              </div>
              <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                {formatResetClockTime(activeResetAt, nowMs)}
              </div>
              <div
                className="w-[104px] h-[3px] rounded-full overflow-hidden mt-1 ml-auto"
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
            </div>

            <button
              type="button"
              onClick={() => onResetNow(account.id)}
              className="apple-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Now
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 relative">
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
          </div>
        )}

        <button
          type="button"
          onClick={() => onEdit(account)}
          title="Edit account"
          aria-label={`Edit ${account.label}`}
          className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] opacity-40 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

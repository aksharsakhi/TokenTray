import React, { useEffect, useMemo, useRef, useState } from "react";
import { CalendarClock, Clock, ShieldAlert, X } from "lucide-react";
import { Account } from "../types/account";
import {
  formatCompactDuration,
  formatResetClockTime,
  parseFlexibleResetInput,
  toDatetimeLocalValue,
} from "../utils/time";

interface LimitHitPopoverProps {
  account: Account;
  placement?: "top" | "bottom";
  onClose: () => void;
  onStartSessionCooldown: (resetAt: Date) => void;
  onStartWeeklyCooldown: (resetAt: Date) => void;
}

export const LimitHitPopover: React.FC<LimitHitPopoverProps> = ({
  account,
  placement = "bottom",
  onClose,
  onStartSessionCooldown,
  onStartWeeklyCooldown,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [quickInput, setQuickInput] = useState("");
  const [useDateTimePicker, setUseDateTimePicker] = useState(false);
  const weeklyDays = account.weeklyWindow.durationDays ?? 7;

  const [exactDateTime, setExactDateTime] = useState(() =>
    toDatetimeLocalValue(
      new Date(Date.now() + account.sessionWindow.durationMinutes * 60_000)
    )
  );
  const [weeklyDateTime, setWeeklyDateTime] = useState(() =>
    toDatetimeLocalValue(new Date(Date.now() + weeklyDays * 86_400_000))
  );
  const [showWeeklyPicker, setShowWeeklyPicker] = useState(false);

  // Close on Escape or outside click
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const parsedQuick = useMemo(
    () => parseFlexibleResetInput(quickInput, Date.now()),
    [quickInput]
  );

  const defaultDurationLabel = useMemo(() => {
    const mins = account.sessionWindow.durationMinutes;
    if (mins % 60 === 0) return `${mins / 60}h`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }, [account.sessionWindow.durationMinutes]);

  const handleDefaultClick = () => {
    if (account.sessionWindow.enabled) {
      const target = new Date(
        Date.now() + account.sessionWindow.durationMinutes * 60_000
      );
      onStartSessionCooldown(target);
    } else {
      const target = new Date(Date.now() + weeklyDays * 86_400_000);
      onStartWeeklyCooldown(target);
    }
    onClose();
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (useDateTimePicker) {
      const parsed = new Date(exactDateTime);
      if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()) {
        if (account.sessionWindow.enabled) {
          onStartSessionCooldown(parsed);
        } else {
          onStartWeeklyCooldown(parsed);
        }
        onClose();
      }
      return;
    }

    if (parsedQuick) {
      if (account.sessionWindow.enabled) {
        onStartSessionCooldown(parsedQuick.date);
      } else {
        onStartWeeklyCooldown(parsedQuick.date);
      }
      onClose();
    }
  };

  const handleWeeklyQuick = () => {
    const target = new Date(Date.now() + weeklyDays * 86_400_000);
    onStartWeeklyCooldown(target);
    onClose();
  };

  const handleWeeklyCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = new Date(weeklyDateTime);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()) {
      onStartWeeklyCooldown(parsed);
      onClose();
    }
  };

  const positionClass =
    placement === "bottom"
      ? "top-full mt-2 origin-top-right"
      : "bottom-full mb-2 origin-bottom-right";

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Set limit cooldown for ${account.label}`}
      className={`apple-popover absolute right-0 ${positionClass} w-[296px] rounded-[12px] p-3 z-30`}
    >
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[12px] font-semibold text-[var(--text-primary)]">
          Mark Limit Hit
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popover"
          className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Option 1: 1-Click Default Window */}
      <button
        type="button"
        onClick={handleDefaultClick}
        className="apple-press w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-[12px] font-medium text-white cursor-pointer mb-2.5"
        style={{ backgroundColor: "var(--accent)" }}
      >
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {account.sessionWindow.enabled
            ? `Start ${defaultDurationLabel} cooldown`
            : `Start ${weeklyDays}d weekly cooldown`}
        </span>
        <span className="text-[11px] opacity-85">1-click</span>
      </button>

      {/* Option 2: Exact Reset Time or Relative Duration */}
      <form
        onSubmit={handleQuickSubmit}
        className="p-2.5 rounded-[9px] mb-2 border border-[var(--border-hairline)]"
        style={{ backgroundColor: "var(--bg-surface-secondary)" }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor={`quick-reset-${account.id}`}
            className="text-[11px] font-medium text-[var(--text-secondary)]"
          >
            Exact Reset Time / Duration
          </label>
          <button
            type="button"
            onClick={() => setUseDateTimePicker((v) => !v)}
            className="text-[11px] font-medium hover:underline cursor-pointer"
            style={{ color: "var(--accent)" }}
          >
            {useDateTimePicker ? "Text input" : "Calendar"}
          </button>
        </div>

        {!useDateTimePicker ? (
          <>
            <div className="flex gap-1.5">
              <input
                ref={inputRef}
                id={`quick-reset-${account.id}`}
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="e.g. 4:30 PM or 2h 15m"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-[7px] text-[12px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
              />
              <button
                type="submit"
                disabled={!parsedQuick}
                className="apple-press px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Set
              </button>
            </div>
            <div className="mt-1.5 text-[11px] min-h-[16px]">
              {quickInput.trim() === "" ? (
                <span className="text-[var(--text-tertiary)]">
                  Try “6:45 PM”, “16:30”, or “2h 15m”
                </span>
              ) : parsedQuick ? (
                <span style={{ color: "var(--status-cooling)" }}>
                  {formatResetClockTime(parsedQuick.date.toISOString())} · in{" "}
                  {formatCompactDuration(
                    parsedQuick.date.getTime() - Date.now()
                  )}
                </span>
              ) : (
                <span style={{ color: "var(--status-weekly)" }}>
                  Enter a time (4:30 PM) or duration (2h 15m)
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-1.5">
            <input
              type="datetime-local"
              value={exactDateTime}
              onChange={(e) => setExactDateTime(e.target.value)}
              className="w-full px-2 py-1.5 rounded-[7px] text-[12px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="apple-press w-full py-1.5 rounded-[7px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
            >
              Apply Exact Reset
            </button>
          </div>
        )}
      </form>

      {/* Option 3: Weekly Limit Hit */}
      <div className="pt-1 border-t border-[var(--border-hairline)]">
        {!showWeeklyPicker ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleWeeklyQuick}
              className="apple-press flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--status-weekly-bg)",
                color: "var(--status-weekly)",
              }}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Weekly Limit Hit (+{weeklyDays}d)
            </button>
            <button
              type="button"
              onClick={() => setShowWeeklyPicker(true)}
              title="Pick weekly reset date"
              aria-label="Pick weekly reset date"
              className="apple-press px-2 py-1.5 rounded-[8px] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleWeeklyCustomSubmit} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-medium"
                style={{ color: "var(--status-weekly)" }}
              >
                Weekly Reset Date & Time
              </span>
              <button
                type="button"
                onClick={() => setShowWeeklyPicker(false)}
                className="text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Back
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                type="datetime-local"
                value={weeklyDateTime}
                onChange={(e) => setWeeklyDateTime(e.target.value)}
                className="flex-1 min-w-0 px-2 py-1 rounded-[7px] text-[11px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="apple-press px-2.5 py-1 rounded-[7px] text-[12px] font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--status-weekly-bg)",
                  color: "var(--status-weekly)",
                }}
              >
                Set
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

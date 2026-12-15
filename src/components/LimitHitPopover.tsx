import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarClock, Clock, ShieldAlert, X } from "lucide-react";
import { Account } from "../types/account";
import {
  formatCompactDuration,
  formatResetClockTime,
  formatWindowDurationBadge,
  getWeeklyDurationMinutes,
  parseFlexibleResetInput,
  toDatetimeLocalValue,
} from "../utils/time";

interface LimitHitPopoverProps {
  account: Account;
  anchorEl?: HTMLElement | null;
  placement?: "top" | "bottom";
  onClose: () => void;
  onStartSessionCooldown: (resetAt: Date) => void;
  onStartWeeklyCooldown: (resetAt: Date) => void;
}

export const LimitHitPopover: React.FC<LimitHitPopoverProps> = ({
  account,
  anchorEl,
  placement = "bottom",
  onClose,
  onStartSessionCooldown,
  onStartWeeklyCooldown,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const weeklyDurationMinutes = getWeeklyDurationMinutes(account);
  const weeklyBadge = formatWindowDurationBadge(weeklyDurationMinutes);
  const defaultTarget = account.sessionWindow.enabled ? "session" : "weekly";

  const [targetKind, setTargetKind] = useState<"session" | "weekly">(
    defaultTarget
  );
  const [quickInput, setQuickInput] = useState("");
  const [useDateTimePicker, setUseDateTimePicker] = useState(false);

  const [exactDateTime, setExactDateTime] = useState(() =>
    toDatetimeLocalValue(
      new Date(
        Date.now() +
          (defaultTarget === "session"
            ? account.sessionWindow.durationMinutes
            : weeklyDurationMinutes) *
            60_000
      )
    )
  );
  const [weeklyDateTime, setWeeklyDateTime] = useState(() =>
    toDatetimeLocalValue(new Date(Date.now() + weeklyDurationMinutes * 60_000))
  );
  const [showWeeklyPicker, setShowWeeklyPicker] = useState(false);

  const [coords, setCoords] = useState<{
    top: number;
    right: number;
    origin: string;
  } | null>(null);

  // Measure button & viewport so the popover NEVER clips under toolbars or screen edges
  useLayoutEffect(() => {
    if (!anchorEl || typeof window === "undefined") return;

    const updatePosition = () => {
      const rect = anchorEl.getBoundingClientRect();
      const popHeight = popoverRef.current?.offsetHeight || 310;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      const openBelow = spaceBelow >= popHeight + 12 || spaceBelow >= spaceAbove;
      const top = openBelow
        ? Math.min(rect.bottom + 8, Math.max(8, window.innerHeight - popHeight - 8))
        : Math.max(8, rect.top - popHeight - 8);
      const right = Math.max(8, Math.min(window.innerWidth - 316, window.innerWidth - rect.right));

      setCoords({
        top,
        right,
        origin: openBelow ? "top right" : "bottom right",
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchorEl, targetKind, useDateTimePicker, showWeeklyPicker]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (anchorEl && anchorEl.contains(target)) return;
      if (popoverRef.current && !popoverRef.current.contains(target)) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose, anchorEl]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleTargetChange = (next: "session" | "weekly") => {
    setTargetKind(next);
    const mins =
      next === "session"
        ? account.sessionWindow.durationMinutes
        : weeklyDurationMinutes;
    setExactDateTime(toDatetimeLocalValue(new Date(Date.now() + mins * 60_000)));
  };

  const parsedQuick = useMemo(
    () => parseFlexibleResetInput(quickInput, Date.now()),
    [quickInput]
  );

  const sessionDurationLabel = useMemo(
    () => formatWindowDurationBadge(account.sessionWindow.durationMinutes),
    [account.sessionWindow.durationMinutes]
  );

  const applyTargetDate = (date: Date) => {
    if (targetKind === "session") {
      onStartSessionCooldown(date);
    } else {
      onStartWeeklyCooldown(date);
    }
    onClose();
  };

  const handleDefaultClick = () => {
    const mins =
      targetKind === "session"
        ? account.sessionWindow.durationMinutes
        : weeklyDurationMinutes;
    applyTargetDate(new Date(Date.now() + mins * 60_000));
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (useDateTimePicker) {
      const parsed = new Date(exactDateTime);
      if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()) {
        applyTargetDate(parsed);
      }
      return;
    }
    if (parsedQuick) {
      applyTargetDate(parsedQuick.date);
    }
  };

  const handleWeeklyQuick = () => {
    const target = new Date(Date.now() + weeklyDurationMinutes * 60_000);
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

  const fallbackPositionClass =
    placement === "bottom"
      ? "top-full mt-2 origin-top-right"
      : "bottom-full mb-2 origin-bottom-right";

  const usePortal = !!anchorEl && typeof document !== "undefined";

  const popoverBody = (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Set limit cooldown for ${account.label}`}
      className={`apple-popover no-drag w-[308px] rounded-[12px] p-3 ${
        usePortal ? "fixed z-[70]" : `absolute right-0 ${fallbackPositionClass} z-30`
      }`}
      style={
        usePortal && coords
          ? {
              top: `${coords.top}px`,
              right: `${coords.right}px`,
              transformOrigin: coords.origin,
            }
          : usePortal
          ? { top: "64px", right: "24px" }
          : undefined
      }
    >
      <div className="flex items-center justify-between mb-2">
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

      {/* Window selector: Session vs Weekly / Long */}
      <div
        className="grid grid-cols-2 gap-1 p-1 rounded-[8px] mb-2.5"
        style={{ backgroundColor: "var(--bg-segment)" }}
      >
        <button
          type="button"
          onClick={() => handleTargetChange("session")}
          className={`apple-press py-1 px-2 rounded-[6px] text-[11px] font-medium cursor-pointer ${
            targetKind === "session"
              ? "text-[var(--text-primary)] shadow-xs"
              : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          }`}
          style={
            targetKind === "session"
              ? { backgroundColor: "var(--bg-segment-active)" }
              : undefined
          }
        >
          Session ({sessionDurationLabel})
        </button>
        <button
          type="button"
          onClick={() => handleTargetChange("weekly")}
          className={`apple-press py-1 px-2 rounded-[6px] text-[11px] font-medium cursor-pointer ${
            targetKind === "weekly"
              ? "text-[var(--text-primary)] shadow-xs"
              : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          }`}
          style={
            targetKind === "weekly"
              ? { backgroundColor: "var(--bg-segment-active)" }
              : undefined
          }
        >
          Weekly / Long ({weeklyBadge})
        </button>
      </div>

      {/* Option 1: 1-Click Default Window */}
      <button
        type="button"
        onClick={handleDefaultClick}
        className="apple-press w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-[12px] font-medium text-white cursor-pointer mb-2.5"
        style={{
          backgroundColor:
            targetKind === "weekly" ? "var(--status-weekly-dot)" : "var(--accent)",
        }}
      >
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {targetKind === "session"
            ? `Start ${sessionDurationLabel} cooldown`
            : `Start ${weeklyBadge} weekly cooldown`}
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
            {targetKind === "weekly"
              ? "Days & Hours / Exact Date"
              : "Exact Reset Time / Duration"}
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
                placeholder={
                  targetKind === "weekly"
                    ? "e.g. 2d 14h or Dec 22 4:30 PM"
                    : "e.g. 4:30 PM or 2h 15m"
                }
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
                  {targetKind === "weekly"
                    ? "Supports “2d 14h”, “3d 6h”, or “Dec 20 5pm”"
                    : "Try “6:45 PM”, “16:30”, “2h 15m”, or “2d 14h”"}
                </span>
              ) : parsedQuick ? (
                <span
                  style={{
                    color:
                      targetKind === "weekly"
                        ? "var(--status-weekly)"
                        : "var(--status-cooling)",
                  }}
                >
                  {formatResetClockTime(parsedQuick.date.toISOString())} · in{" "}
                  {formatCompactDuration(
                    parsedQuick.date.getTime() - Date.now()
                  )}
                </span>
              ) : (
                <span style={{ color: "var(--status-weekly)" }}>
                  Enter time (4:30 PM) or duration (2h 15m / 2d 14h)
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

      {/* Option 3: Instant Weekly Limit Hit Shortcut */}
      {targetKind === "session" && (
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
                Weekly Limit Hit (+{weeklyBadge})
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
                  className="flex-1 min-w-0 px-2 py-1 rounded-[7px] text-[11.5px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="apple-press px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-white cursor-pointer"
                  style={{ backgroundColor: "var(--status-weekly-dot)" }}
                >
                  Set
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );

  return usePortal ? createPortal(popoverBody, document.body) : popoverBody;
};

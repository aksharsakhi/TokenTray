import React, { useMemo, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Account } from "../types/account";
import { formatCompactDuration, formatResetClockTime } from "../utils/time";
import { ProviderIcon } from "./ProviderIcon";

interface CalendarPageProps {
  accounts: Account[];
  nowMs: number;
  onResetSessionWindow?: (id: string) => void;
  onResetWeeklyWindow?: (id: string) => void;
  onResetNow: (id: string) => void;
  onEditAccount: (account: Account) => void;
}

interface ResetEvent {
  id: string;
  account: Account;
  kind: "session" | "weekly";
  exhausted: boolean;
  resetAtIso: string;
  resetMs: number;
  dateKey: string;
}

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const CalendarPage: React.FC<CalendarPageProps> = ({
  accounts,
  nowMs,
  onResetSessionWindow,
  onResetWeeklyWindow,
  onResetNow,
  onEditAccount,
}) => {
  const today = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = toDateKey(today);

  const [viewYear, setViewYear] = useState(() => today.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() => todayKey);

  // Collect all active reset events (both Session & Weekly/Long rolling or exhausted)
  const events = useMemo(() => {
    const list: ResetEvent[] = [];
    for (const acc of accounts) {
      if (acc.sessionWindow.enabled && acc.sessionWindow.resetAt) {
        const ms = Date.parse(acc.sessionWindow.resetAt);
        if (!Number.isNaN(ms) && ms > nowMs) {
          list.push({
            id: `${acc.id}-session`,
            account: acc,
            kind: "session",
            exhausted: acc.sessionWindow.exhausted !== false,
            resetAtIso: acc.sessionWindow.resetAt,
            resetMs: ms,
            dateKey: toDateKey(new Date(ms)),
          });
        }
      }
      if (acc.weeklyWindow.enabled && acc.weeklyWindow.resetAt) {
        const ms = Date.parse(acc.weeklyWindow.resetAt);
        if (!Number.isNaN(ms) && ms > nowMs) {
          list.push({
            id: `${acc.id}-weekly`,
            account: acc,
            kind: "weekly",
            exhausted: acc.weeklyWindow.exhausted !== false,
            resetAtIso: acc.weeklyWindow.resetAt,
            resetMs: ms,
            dateKey: toDateKey(new Date(ms)),
          });
        }
      }
    }
    list.sort((a, b) => a.resetMs - b.resetMs);
    return list;
  }, [accounts, nowMs]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ResetEvent[]>();
    for (const ev of events) {
      const arr = map.get(ev.dateKey) ?? [];
      arr.push(ev);
      map.set(ev.dateKey, arr);
    }
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{
      date: Date;
      dateKey: string;
      inCurrentMonth: boolean;
    }> = [];

    // Leading days from previous month
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth, -i);
      cells.push({ date: d, dateKey: toDateKey(d), inCurrentMonth: false });
    }
    // Days in current month
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ date: d, dateKey: toDateKey(d), inCurrentMonth: true });
    }
    // Trailing days to fill full weeks (35 or 42 cells)
    while (cells.length % 7 !== 0) {
      const nextDay = cells.length - startOffset - daysInMonth + 1;
      const d = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({ date: d, dateKey: toDateKey(d), inCurrentMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

  const selectedDayEvents = eventsByDate.get(selectedDateKey) ?? [];
  const selectedDayDate = useMemo(() => {
    const [y, m, d] = selectedDateKey.split("-").map(Number);
    return new Date(y, m - 1, d);
  }, [selectedDateKey]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateKey(todayKey);
  };

  return (
    <div
      role="region"
      aria-label="Reset Calendar"
      className="flex flex-col gap-5 pb-12"
    >
      {/* Month Controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            {monthTitle}
          </h2>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)] tabular-nums">
            {events.length} scheduled {events.length === 1 ? "reset" : "resets"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="apple-press px-2.5 py-1 rounded-[7px] text-[12px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Month Grid */}
      <div
        className="rounded-[12px] overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          boxShadow: "var(--shadow-group)",
        }}
      >
        <div className="grid grid-cols-7 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-secondary)]">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarCells.map((cell, index) => {
            const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
            const isToday = cell.dateKey === todayKey;
            const isSelected = cell.dateKey === selectedDateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`min-h-[84px] p-1.5 flex flex-col items-stretch text-left border-b border-r border-[var(--border-hairline)] transition-colors cursor-pointer ${
                  index % 7 === 6 ? "border-r-0" : ""
                } ${
                  isSelected
                    ? "bg-[var(--accent-tint)]"
                    : "hover:bg-[var(--bg-surface-hover)]"
                } ${!cell.inCurrentMonth ? "opacity-45" : ""}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11.5px] font-semibold tabular-nums ${
                      isToday
                        ? "text-white"
                        : isSelected
                        ? "text-[var(--accent)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                    style={
                      isToday ? { backgroundColor: "var(--accent)" } : undefined
                    }
                  >
                    {cell.date.getDate()}
                  </span>
                  {dayEvents.length > 2 && (
                    <span className="text-[10px] font-medium text-[var(--text-tertiary)] tabular-nums">
                      +{dayEvents.length - 2}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 overflow-hidden">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center gap-1 px-1.5 py-[2px] rounded-[5px] text-[10.5px] font-medium truncate"
                      style={{
                        backgroundColor:
                          ev.kind === "weekly"
                            ? "var(--status-weekly-bg)"
                            : "var(--status-cooling-bg)",
                        color:
                          ev.kind === "weekly"
                            ? "var(--status-weekly)"
                            : "var(--status-cooling)",
                      }}
                    >
                      <ProviderIcon provider={ev.account.provider} size="sm" />
                      <span className="truncate">{ev.account.label}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda + Upcoming Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Selected Day Schedule */}
        <section aria-label="Selected day resets">
          <div className="px-1 pb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
            <span>
              {selectedDateKey === todayKey
                ? "Today"
                : selectedDayDate.toLocaleDateString([], {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
            </span>
            <span className="tabular-nums">{selectedDayEvents.length}</span>
          </div>

          <div
            className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              boxShadow: "var(--shadow-group)",
            }}
          >
            {selectedDayEvents.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12.5px] text-[var(--text-tertiary)] flex flex-col items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 opacity-60" aria-hidden="true" />
                <span>No limit resets scheduled on this day.</span>
              </div>
            ) : (
              selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderIcon provider={ev.account.provider} size="md" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onEditAccount(ev.account)}
                        className="text-[13px] font-semibold text-[var(--text-primary)] hover:underline truncate block text-left cursor-pointer"
                      >
                        {ev.account.label}
                      </button>
                      <div className="text-[11px] text-[var(--text-tertiary)] truncate">
                        {ev.kind === "weekly"
                          ? ev.exhausted
                            ? "Weekly Cap Hit"
                            : "Weekly Cycle Reset"
                          : ev.exhausted
                          ? "Session Cooldown Reset"
                          : "Session Window Refresh"}{" "}
                        · {ev.account.profileHint || ev.account.planTier}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div
                        className="font-mono-tabular text-[12px] font-semibold"
                        style={{
                          color:
                            ev.kind === "weekly"
                              ? "var(--status-weekly)"
                              : "var(--status-cooling)",
                        }}
                      >
                        {new Date(ev.resetAtIso).toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-tertiary)] tabular-nums">
                        in {formatCompactDuration(ev.resetMs - nowMs)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (ev.kind === "session" && onResetSessionWindow) {
                          onResetSessionWindow(ev.account.id);
                        } else if (ev.kind === "weekly" && onResetWeeklyWindow) {
                          onResetWeeklyWindow(ev.account.id);
                        } else {
                          onResetNow(ev.account.id);
                        }
                      }}
                      title={
                        ev.kind === "weekly"
                          ? "Reset weekly window"
                          : "Reset session window"
                      }
                      aria-label={`Reset ${ev.account.label} ${ev.kind} window`}
                      className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* All Upcoming Resets Chronological Timeline */}
        <section aria-label="Upcoming resets timeline">
          <div className="px-1 pb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
            <span>All Upcoming Resets</span>
            <span className="tabular-nums">{events.length}</span>
          </div>

          <div
            className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              boxShadow: "var(--shadow-group)",
            }}
          >
            {events.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12.5px] text-[var(--text-tertiary)]">
                All accounts are currently Ready.
              </div>
            ) : (
              events.map((ev) => (
                <button
                  key={`upcoming-${ev.id}`}
                  type="button"
                  onClick={() => {
                    const d = new Date(ev.resetMs);
                    setViewYear(d.getFullYear());
                    setViewMonth(d.getMonth());
                    setSelectedDateKey(ev.dateKey);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderIcon provider={ev.account.provider} size="md" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                        {ev.account.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-tertiary)] truncate">
                        <span
                          style={{
                            color:
                              ev.kind === "weekly"
                                ? "var(--status-weekly)"
                                : "var(--status-cooling)",
                          }}
                        >
                          {ev.kind === "weekly"
                            ? ev.exhausted
                              ? "Weekly Cap"
                              : "Weekly Cycle"
                            : ev.exhausted
                            ? "Session Limit"
                            : "Session Refresh"}
                        </span>{" "}
                        · {formatResetClockTime(ev.resetAtIso, nowMs)}
                      </div>
                    </div>
                  </div>

                  <span
                    className="font-mono-tabular text-[12px] font-semibold shrink-0"
                    style={{
                      color:
                        ev.kind === "weekly"
                          ? "var(--status-weekly)"
                          : "var(--status-cooling)",
                    }}
                  >
                    {formatCompactDuration(ev.resetMs - nowMs)}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

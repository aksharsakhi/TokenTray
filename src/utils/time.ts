import { Account, AccountStatus } from "../types/account";

export function isWindowRunning(
  window: { enabled: boolean; resetAt: string | null },
  nowMs: number
): boolean {
  return (
    window.enabled &&
    !!window.resetAt &&
    Date.parse(window.resetAt) > nowMs
  );
}

export function isWindowExhausted(
  window: { enabled: boolean; resetAt: string | null; exhausted?: boolean },
  nowMs: number
): boolean {
  // Note: legacy data without `exhausted` defined and a non-null resetAt treated as exhausted
  return isWindowRunning(window, nowMs) && window.exhausted !== false;
}

export function deriveAccountStatus(account: Account, nowMs: number): AccountStatus {
  if (isWindowExhausted(account.weeklyWindow, nowMs)) {
    return "weekly_cap";
  }

  if (isWindowExhausted(account.sessionWindow, nowMs)) {
    return "cooling_down";
  }

  if (account.inUse) {
    return "in_use";
  }

  return "ready";
}

export function getActiveResetAt(account: Account, nowMs: number): string | null {
  const status = deriveAccountStatus(account, nowMs);
  if (status === "weekly_cap") return account.weeklyWindow.resetAt;
  if (status === "cooling_down") return account.sessionWindow.resetAt;

  // For available accounts with running clocks, surface the earliest active reset
  const candidates: number[] = [];
  if (isWindowRunning(account.sessionWindow, nowMs) && account.sessionWindow.resetAt) {
    candidates.push(Date.parse(account.sessionWindow.resetAt));
  }
  if (isWindowRunning(account.weeklyWindow, nowMs) && account.weeklyWindow.resetAt) {
    candidates.push(Date.parse(account.weeklyWindow.resetAt));
  }
  if (candidates.length === 0) return null;
  const earliest = Math.min(...candidates);
  return new Date(earliest).toISOString();
}

export function getActiveStartedAt(account: Account, nowMs: number): string | null {
  const status = deriveAccountStatus(account, nowMs);
  if (status === "weekly_cap") return account.weeklyWindow.startedAt ?? null;
  if (status === "cooling_down") return account.sessionWindow.startedAt ?? null;
  return null;
}

const STATUS_RANK: Record<AccountStatus, number> = {
  in_use: 0,
  ready: 1,
  cooling_down: 2,
  weekly_cap: 3,
};

export function sortAccounts(accounts: Account[], nowMs: number): Account[] {
  return [...accounts].sort((a, b) => {
    const statusA = deriveAccountStatus(a, nowMs);
    const statusB = deriveAccountStatus(b, nowMs);

    const rankDiff = STATUS_RANK[statusA] - STATUS_RANK[statusB];
    if (rankDiff !== 0) return rankDiff;

    if (statusA === "cooling_down" || statusA === "weekly_cap") {
      const resetA = getActiveResetAt(a, nowMs);
      const resetB = getActiveResetAt(b, nowMs);
      const timeA = resetA ? Date.parse(resetA) : Number.MAX_SAFE_INTEGER;
      const timeB = resetB ? Date.parse(resetB) : Number.MAX_SAFE_INTEGER;
      if (timeA !== timeB) return timeA - timeB;
    }

    return a.label.localeCompare(b.label, undefined, { sensitivity: "base" });
  });
}

export function formatCountdown(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");

  if (days > 0) {
    return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function formatCompactDuration(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function formatResetClockTime(iso: string, nowMs: number = Date.now()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Invalid time";

  const now = new Date(nowMs);
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow =
    date.getFullYear() === tomorrow.getFullYear() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getDate() === tomorrow.getDate();

  const timeStr = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  if (isSameDay) {
    return `Ready at ${timeStr}`;
  }
  if (isTomorrow) {
    return `Tomorrow ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
  return `${dateStr}, ${timeStr}`;
}

export function getWeeklyDurationMinutes(account: Account): number {
  if (
    typeof account.weeklyWindow.durationMinutes === "number" &&
    account.weeklyWindow.durationMinutes > 0
  ) {
    return account.weeklyWindow.durationMinutes;
  }
  if (
    typeof account.weeklyWindow.durationDays === "number" &&
    account.weeklyWindow.durationDays > 0
  ) {
    return account.weeklyWindow.durationDays * 1440;
  }
  return 7 * 1440;
}

export function formatWindowDurationBadge(totalMinutes: number): string {
  const mins = Math.max(1, Math.round(totalMinutes));
  const days = Math.floor(mins / 1440);
  const remMins = mins % 1440;
  const hours = Math.floor(remMins / 60);
  const minutes = remMins % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

export function computeProgressPercent(
  startedAt: string | null | undefined,
  resetAt: string | null,
  fallbackDurationMinutes: number,
  nowMs: number
): number {
  if (!resetAt) return 100;
  const endMs = Date.parse(resetAt);
  if (Number.isNaN(endMs)) return 0;

  let startMs = startedAt ? Date.parse(startedAt) : NaN;
  if (Number.isNaN(startMs) || startMs >= endMs) {
    startMs = endMs - Math.max(1, fallbackDurationMinutes) * 60_000;
  }

  const total = endMs - startMs;
  if (total <= 0) return 100;

  const elapsed = nowMs - startMs;
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

/**
 * Parses flexible user inputs such as:
 * - "4:30 PM", "4:30pm", "16:30", "9am" -> next occurrence of that clock time (today or tomorrow)
 * - "2h 15m", "45m", "3h", "1d 4h", "1.5h" -> duration from now
 */
export function parseFlexibleResetInput(
  raw: string,
  nowMs: number = Date.now()
): { date: Date; kind: "clock" | "duration" } | null {
  const input = raw.trim();
  if (!input) return null;

  // 1. Duration format: e.g. "2h 15m", "1d 4h 30m", "45m", "3h", "90s", "1.5h"
  const durationTokenRegex = /(\d+(?:\.\d+)?)\s*(d|days?|h|hrs?|hours?|m|mins?|minutes?|s|secs?|seconds?)/gi;
  const durationMatches = [...input.matchAll(durationTokenRegex)];
  const stripped = input.replace(durationTokenRegex, "").replace(/[\s,]+/g, "");
  if (durationMatches.length > 0 && stripped === "") {
    let totalMs = 0;
    for (const match of durationMatches) {
      const value = parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      if (unit.startsWith("d")) totalMs += value * 86_400_000;
      else if (unit.startsWith("h")) totalMs += value * 3_600_000;
      else if (unit.startsWith("m")) totalMs += value * 60_000;
      else if (unit.startsWith("s")) totalMs += value * 1_000;
    }
    if (totalMs > 0) {
      return { date: new Date(nowMs + totalMs), kind: "duration" };
    }
  }

  // 2. Clock time format: "4:30 PM", "16:30", "4pm", "11:05am", "4.30 pm"
  const clockRegex = /^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i;
  const clockMatch = input.match(clockRegex);
  if (clockMatch) {
    let hours = parseInt(clockMatch[1], 10);
    const minutes = clockMatch[2] ? parseInt(clockMatch[2], 10) : 0;
    const meridiem = clockMatch[3]?.toLowerCase();

    if (minutes < 0 || minutes > 59) return null;

    if (meridiem) {
      if (hours < 1 || hours > 12) return null;
      if (meridiem === "am" && hours === 12) hours = 0;
      if (meridiem === "pm" && hours !== 12) hours += 12;
    } else {
      if (hours < 0 || hours > 23) return null;
    }

    const candidate = new Date(nowMs);
    candidate.setHours(hours, minutes, 0, 0);
    if (candidate.getTime() <= nowMs + 5_000) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return { date: candidate, kind: "clock" };
  }

  // 3. Fallback native Date parsing (e.g. "Dec 20 4:30 PM" or ISO)
  const parsed = Date.parse(input);
  if (!Number.isNaN(parsed) && parsed > nowMs) {
    return { date: new Date(parsed), kind: "clock" };
  }

  return null;
}

export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

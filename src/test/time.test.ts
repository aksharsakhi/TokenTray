import { describe, expect, it } from "vitest";
import { Account } from "../types/account";
import {
  computeProgressPercent,
  deriveAccountStatus,
  formatCompactDuration,
  formatCountdown,
  parseFlexibleResetInput,
  sortAccounts,
} from "../utils/time";

function makeAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: overrides.id ?? "acc-1",
    provider: overrides.provider ?? "Gemini",
    planTier: overrides.planTier ?? "AI Pro",
    label: overrides.label ?? "test@example.com",
    profileHint: overrides.profileHint ?? "Chrome Profile 1",
    sessionWindow: overrides.sessionWindow ?? {
      enabled: true,
      durationMinutes: 300,
      startedAt: null,
      resetAt: null,
    },
    weeklyWindow: overrides.weeklyWindow ?? {
      enabled: false,
      startedAt: null,
      resetAt: null,
    },
    creditsNote: overrides.creditsNote ?? "",
    notifyOnReset: overrides.notifyOnReset ?? true,
    inUse: overrides.inUse ?? false,
  };
}

describe("deriveAccountStatus", () => {
  const now = Date.parse("2026-12-14T12:00:00.000Z");

  it("returns ready when no active timers and not inUse", () => {
    expect(deriveAccountStatus(makeAccount(), now)).toBe("ready");
  });

  it("returns in_use when inUse is true and no active cooldown", () => {
    expect(deriveAccountStatus(makeAccount({ inUse: true }), now)).toBe("in_use");
  });

  it("returns cooling_down when session resetAt is in the future", () => {
    const acc = makeAccount({
      inUse: true,
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        resetAt: new Date(now + 60_000).toISOString(),
      },
    });
    expect(deriveAccountStatus(acc, now)).toBe("cooling_down");
  });

  it("returns weekly_cap with precedence over cooling_down", () => {
    const acc = makeAccount({
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        resetAt: new Date(now + 60_000).toISOString(),
      },
      weeklyWindow: {
        enabled: true,
        resetAt: new Date(now + 86_400_000).toISOString(),
      },
    });
    expect(deriveAccountStatus(acc, now)).toBe("weekly_cap");
  });

  it("returns ready once resetAt has passed", () => {
    const acc = makeAccount({
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        resetAt: new Date(now - 1000).toISOString(),
      },
    });
    expect(deriveAccountStatus(acc, now)).toBe("ready");
  });
});

describe("sortAccounts", () => {
  const now = Date.parse("2026-12-14T12:00:00.000Z");

  it("sorts In Use -> Ready -> Cooling Down (soonest first) -> Weekly Cap", () => {
    const weekly = makeAccount({
      id: "weekly",
      label: "Alpha Weekly",
      weeklyWindow: { enabled: true, resetAt: new Date(now + 500_000).toISOString() },
    });
    const coolLate = makeAccount({
      id: "coolLate",
      label: "Cool Late",
      sessionWindow: { enabled: true, durationMinutes: 300, resetAt: new Date(now + 120_000).toISOString() },
    });
    const coolSoon = makeAccount({
      id: "coolSoon",
      label: "Cool Soon",
      sessionWindow: { enabled: true, durationMinutes: 300, resetAt: new Date(now + 30_000).toISOString() },
    });
    const ready = makeAccount({ id: "ready", label: "Beta Ready" });
    const inUse = makeAccount({ id: "inUse", label: "Zeta Active", inUse: true });

    const sorted = sortAccounts([weekly, coolLate, ready, coolSoon, inUse], now);
    expect(sorted.map((a) => a.id)).toEqual([
      "inUse",
      "ready",
      "coolSoon",
      "coolLate",
      "weekly",
    ]);
  });
});

describe("formatting & progress helpers", () => {
  it("formats HH:MM:SS and multi-day countdowns", () => {
    expect(formatCountdown(3661_000)).toBe("01:01:01");
    expect(formatCountdown(90_061_000)).toBe("1d 01:01:01");
    expect(formatCompactDuration(1450_000)).toBe("24m 10s");
  });

  it("computes elapsed progress percentage cleanly", () => {
    const start = Date.parse("2026-12-14T10:00:00.000Z");
    const end = Date.parse("2026-12-14T15:00:00.000Z");
    const mid = Date.parse("2026-12-14T12:30:00.000Z");
    expect(
      computeProgressPercent(
        new Date(start).toISOString(),
        new Date(end).toISOString(),
        300,
        mid
      )
    ).toBeCloseTo(50, 1);
  });
});

describe("parseFlexibleResetInput", () => {
  const now = new Date(2026, 11, 14, 14, 0, 0, 0).getTime(); // 2:00 PM local

  it("parses relative duration strings", () => {
    const res = parseFlexibleResetInput("2h 15m", now);
    expect(res?.kind).toBe("duration");
    expect(res?.date.getTime()).toBe(now + (2 * 60 + 15) * 60_000);

    const minsOnly = parseFlexibleResetInput("45m", now);
    expect(minsOnly?.date.getTime()).toBe(now + 45 * 60_000);
  });

  it("parses 12h and 24h clock times and rolls past times to tomorrow", () => {
    const laterToday = parseFlexibleResetInput("4:30 PM", now);
    expect(laterToday?.kind).toBe("clock");
    expect(laterToday?.date.getDate()).toBe(14);
    expect(laterToday?.date.getHours()).toBe(16);
    expect(laterToday?.date.getMinutes()).toBe(30);

    const tomorrow = parseFlexibleResetInput("9:15 AM", now);
    expect(tomorrow?.date.getDate()).toBe(15);
    expect(tomorrow?.date.getHours()).toBe(9);
    expect(tomorrow?.date.getMinutes()).toBe(15);

    const military = parseFlexibleResetInput("18:45", now);
    expect(military?.date.getHours()).toBe(18);
    expect(military?.date.getMinutes()).toBe(45);
  });

  it("rejects invalid inputs", () => {
    expect(parseFlexibleResetInput("", now)).toBeNull();
    expect(parseFlexibleResetInput("25:99", now)).toBeNull();
    expect(parseFlexibleResetInput("not a time", now)).toBeNull();
  });
});

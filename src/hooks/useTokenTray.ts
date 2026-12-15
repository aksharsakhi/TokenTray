import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Account,
  AppSettings,
  ProviderFilter,
} from "../types/account";
import {
  createDemoAccounts,
  DEFAULT_SETTINGS,
} from "../utils/presets";
import {
  loadAppData,
  saveAppData,
} from "../utils/storage";
import {
  getLaunchAtStartup,
  sendResetNotification,
  setLaunchAtStartup,
  syncTrayStatus,
} from "../utils/tauriBridge";
import {
  deriveAccountStatus,
  formatCompactDuration,
  getActiveResetAt,
  getWeeklyDurationMinutes,
  isWindowExhausted,
  sortAccounts,
} from "../utils/time";

export interface SummaryStats {
  totalCount: number;
  readyCount: number;
  inUseCount: number;
  coolingCount: number;
  weeklyCapCount: number;
  availableCount: number;
  nextResetAccount: Account | null;
  nextResetAt: string | null;
  nextResetMsRemaining: number | null;
  nextResetIsCooldown: boolean;
}

export interface AppToast {
  id: string;
  title: string;
  body: string;
  tone: "ready" | "info" | "warning";
}

const PRE_RESET_MS = 5 * 60_000;

export function useTokenTray() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [filter, setFilter] = useState<ProviderFilter>("All");
  const [toasts, setToasts] = useState<AppToast[]>([]);

  // Track notified reset keys (`accountId:window:resetAt`) so OS notification fires once per reset
  const notifiedResetsRef = useRef<Set<string>>(new Set());
  const saveTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, body: string, tone: AppToast["tone"] = "ready") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, body, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6000);
    },
    []
  );

  // Initial load from Tauri store / local JSON
  useEffect(() => {
    let active = true;
    (async () => {
      const data = await loadAppData();
      const nativeAutostart = await getLaunchAtStartup();
      if (!active) return;

      const currentMs = Date.now();
      // Clean up any already-expired timers silently on startup without firing stale alerts
      const cleaned = data.accounts.map((acc) => {
        let next = acc;
        if (
          acc.sessionWindow.resetAt &&
          Date.parse(acc.sessionWindow.resetAt) <= currentMs
        ) {
          next = {
            ...next,
            sessionWindow: {
              ...next.sessionWindow,
              startedAt: null,
              resetAt: null,
              exhausted: false,
            },
          };
        }
        if (
          acc.weeklyWindow.resetAt &&
          Date.parse(acc.weeklyWindow.resetAt) <= currentMs
        ) {
          next = {
            ...next,
            weeklyWindow: {
              ...next.weeklyWindow,
              startedAt: null,
              resetAt: null,
              exhausted: false,
            },
          };
        }
        return next;
      });

      setAccounts(cleaned);
      setSettings({
        ...data.settings,
        launchAtStartup:
          nativeAutostart !== null
            ? nativeAutostart
            : data.settings.launchAtStartup,
      });
      setNowMs(currentMs);
      setIsLoaded(true);
    })();

    return () => {
      active = false;
    };
  }, []);

  // Persist changes to local JSON store
  useEffect(() => {
    if (!isLoaded) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveAppData({
        version: 1,
        accounts,
        settings,
      });
    }, 120);
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [accounts, settings, isLoaded]);

  // 1-second timer tick checking expired timers & 5m pre-reset alerts
  useEffect(() => {
    if (!isLoaded) return;

    const interval = window.setInterval(() => {
      const tickMs = Date.now();
      setNowMs(tickMs);

      setAccounts((prev) => {
        let changed = false;
        const notificationsToSend: Array<{
          title: string;
          body: string;
          tone: AppToast["tone"];
        }> = [];

        const updated = prev.map((acc) => {
          let nextAcc = acc;
          let sessionCleared = false;
          let weeklyCleared = false;

          // Session window expiration & pre-reset warning
          if (acc.sessionWindow.enabled && acc.sessionWindow.resetAt) {
            const sEnd = Date.parse(acc.sessionWindow.resetAt);
            const sRem = sEnd - tickMs;

            if (sRem <= 0) {
              const key = `${acc.id}:session:${acc.sessionWindow.resetAt}`;
              const wasExhausted = acc.sessionWindow.exhausted !== false;
              if (
                settings.notificationsEnabled &&
                acc.notifyOnReset &&
                !notifiedResetsRef.current.has(key)
              ) {
                notifiedResetsRef.current.add(key);
                notificationsToSend.push({
                  title: wasExhausted
                    ? `${acc.label} is Ready`
                    : `${acc.label} Session Refreshed`,
                  body: wasExhausted
                    ? `${acc.provider} (${acc.planTier}) cooldown finished.${
                        acc.profileHint ? ` Switch to ${acc.profileHint}.` : ""
                      }`
                    : `${acc.provider} rolling session window refreshed to 100%.`,
                  tone: "ready",
                });
              }
              nextAcc = {
                ...nextAcc,
                sessionWindow: {
                  ...nextAcc.sessionWindow,
                  startedAt: null,
                  resetAt: null,
                  exhausted: false,
                },
              };
              sessionCleared = true;
              changed = true;
            } else if (
              settings.notificationsEnabled &&
              settings.notifyPreReset &&
              acc.notifyOnReset &&
              acc.sessionWindow.exhausted !== false &&
              sRem <= PRE_RESET_MS &&
              sRem > PRE_RESET_MS - 3_000
            ) {
              const preKey = `${acc.id}:pre-session:${acc.sessionWindow.resetAt}`;
              if (!notifiedResetsRef.current.has(preKey)) {
                notifiedResetsRef.current.add(preKey);
                notificationsToSend.push({
                  title: `${acc.label} unlocks in ${formatCompactDuration(sRem)}`,
                  body: `${acc.provider} (${acc.planTier}) cooldown is almost finished.`,
                  tone: "warning",
                });
              }
            }
          }

          // Weekly / Long window expiration & pre-reset warning (independent of session!)
          if (acc.weeklyWindow.enabled && acc.weeklyWindow.resetAt) {
            const wEnd = Date.parse(acc.weeklyWindow.resetAt);
            const wRem = wEnd - tickMs;

            if (wRem <= 0) {
              const key = `${acc.id}:weekly:${acc.weeklyWindow.resetAt}`;
              const wasExhausted = acc.weeklyWindow.exhausted !== false;
              if (
                settings.notificationsEnabled &&
                acc.notifyOnReset &&
                !notifiedResetsRef.current.has(key)
              ) {
                notifiedResetsRef.current.add(key);
                notificationsToSend.push({
                  title: wasExhausted
                    ? `${acc.label} Weekly Cap Reset`
                    : `${acc.label} Weekly Quota Full`,
                  body: `${acc.provider} (${acc.planTier}) weekly/cycle allowance reset to 100%.${
                    acc.profileHint ? ` Switch to ${acc.profileHint}.` : ""
                  }`,
                  tone: "ready",
                });
              }
              nextAcc = {
                ...nextAcc,
                weeklyWindow: {
                  ...nextAcc.weeklyWindow,
                  startedAt: null,
                  resetAt: null,
                  exhausted: false,
                },
              };
              weeklyCleared = true;
              changed = true;
            } else if (
              settings.notificationsEnabled &&
              settings.notifyPreReset &&
              acc.notifyOnReset &&
              acc.weeklyWindow.exhausted !== false &&
              wRem <= PRE_RESET_MS &&
              wRem > PRE_RESET_MS - 3_000
            ) {
              const preKey = `${acc.id}:pre-weekly:${acc.weeklyWindow.resetAt}`;
              if (!notifiedResetsRef.current.has(preKey)) {
                notifiedResetsRef.current.add(preKey);
                notificationsToSend.push({
                  title: `${acc.label} weekly resets in ${formatCompactDuration(wRem)}`,
                  body: `${acc.provider} (${acc.planTier}) full weekly allowance is almost ready.`,
                  tone: "warning",
                });
              }
            }
          }

          if (sessionCleared || weeklyCleared) {
            return nextAcc;
          }
          return acc;
        });

        for (const n of notificationsToSend) {
          pushToast(n.title, n.body, n.tone);
          void sendResetNotification(n.title, n.body, {
            sound: settings.notificationSound,
          });
        }

        return changed ? updated : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    isLoaded,
    settings.notificationsEnabled,
    settings.notifyPreReset,
    settings.notificationSound,
    pushToast,
  ]);

  const sortedAccounts = useMemo(
    () => sortAccounts(accounts, nowMs),
    [accounts, nowMs]
  );

  const filteredAccounts = useMemo(() => {
    if (filter === "All") return sortedAccounts;
    return sortedAccounts.filter((acc) => acc.provider === filter);
  }, [sortedAccounts, filter]);

  const stats: SummaryStats = useMemo(() => {
    let readyCount = 0;
    let inUseCount = 0;
    let coolingCount = 0;
    let weeklyCapCount = 0;

    let nextCooldownAcc: Account | null = null;
    let nextCooldownAt: string | null = null;
    let minCooldownMs = Number.MAX_SAFE_INTEGER;

    let nextActiveAcc: Account | null = null;
    let nextActiveAt: string | null = null;
    let minActiveMs = Number.MAX_SAFE_INTEGER;

    for (const acc of accounts) {
      const st = deriveAccountStatus(acc, nowMs);
      if (st === "ready") readyCount++;
      else if (st === "in_use") inUseCount++;
      else if (st === "cooling_down") coolingCount++;
      else if (st === "weekly_cap") weeklyCapCount++;

      // Track soonest locked-out cooldown first
      if (st === "weekly_cap" && acc.weeklyWindow.resetAt) {
        const ms = Date.parse(acc.weeklyWindow.resetAt);
        if (ms > nowMs && ms < minCooldownMs) {
          minCooldownMs = ms;
          nextCooldownAcc = acc;
          nextCooldownAt = acc.weeklyWindow.resetAt;
        }
      } else if (st === "cooling_down" && acc.sessionWindow.resetAt) {
        const ms = Date.parse(acc.sessionWindow.resetAt);
        if (ms > nowMs && ms < minCooldownMs) {
          minCooldownMs = ms;
          nextCooldownAcc = acc;
          nextCooldownAt = acc.sessionWindow.resetAt;
        }
      } else {
        const activeReset = getActiveResetAt(acc, nowMs);
        if (activeReset) {
          const ms = Date.parse(activeReset);
          if (ms > nowMs && ms < minActiveMs) {
            minActiveMs = ms;
            nextActiveAcc = acc;
            nextActiveAt = activeReset;
          }
        }
      }
    }

    const useCooldown = nextCooldownAcc !== null && nextCooldownAt !== null;
    const pickedAcc = useCooldown ? nextCooldownAcc : nextActiveAcc;
    const pickedAt = useCooldown ? nextCooldownAt : nextActiveAt;
    const pickedMs = useCooldown ? minCooldownMs : minActiveMs;

    return {
      totalCount: accounts.length,
      readyCount,
      inUseCount,
      coolingCount,
      weeklyCapCount,
      availableCount: readyCount + inUseCount,
      nextResetAccount: pickedAcc,
      nextResetAt: pickedAt,
      nextResetMsRemaining: pickedAt !== null ? Math.max(0, pickedMs - nowMs) : null,
      nextResetIsCooldown: useCooldown,
    };
  }, [accounts, nowMs]);

  // Keep OS System Tray / macOS Menu Bar synced
  useEffect(() => {
    if (!isLoaded) return;
    const nextResetText =
      stats.nextResetAccount && stats.nextResetMsRemaining !== null
        ? `${stats.nextResetAccount.label} in ${formatCompactDuration(
            stats.nextResetMsRemaining
          )}`
        : null;

    void syncTrayStatus({
      readyCount: stats.availableCount,
      inUseCount: stats.inUseCount,
      coolingCount: stats.coolingCount,
      weeklyCapCount: stats.weeklyCapCount,
      nextResetText,
    });
  }, [
    isLoaded,
    stats.availableCount,
    stats.inUseCount,
    stats.coolingCount,
    stats.weeklyCapCount,
    stats.nextResetAccount,
    stats.nextResetMsRemaining,
  ]);

  const addAccount = useCallback((account: Omit<Account, "id">) => {
    const newAccount: Account = {
      ...account,
      id: crypto.randomUUID(),
    };
    setAccounts((prev) => [...prev, newAccount]);
  }, []);

  const updateAccount = useCallback(
    (id: string, patch: Partial<Account>) => {
      setAccounts((prev) =>
        prev.map((acc) => (acc.id === id ? { ...acc, ...patch } : acc))
      );
    },
    []
  );

  const deleteAccount = useCallback((id: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
  }, []);

  const toggleInUse = useCallback(
    (id: string) => {
      const now = Date.now();
      const nowIso = new Date(now).toISOString();

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== id) return acc;
          const nextInUse = !acc.inUse;

          // On starting Use: automatically start Session AND Weekly clocks if enabled and idle
          if (nextInUse && settings.autoStartTimersOnUse) {
            const sessionRunning =
              acc.sessionWindow.resetAt &&
              Date.parse(acc.sessionWindow.resetAt) > now;
            const weeklyRunning =
              acc.weeklyWindow.resetAt &&
              Date.parse(acc.weeklyWindow.resetAt) > now;

            const nextSession =
              acc.sessionWindow.enabled && !sessionRunning
                ? {
                    ...acc.sessionWindow,
                    startedAt: nowIso,
                    resetAt: new Date(
                      now + acc.sessionWindow.durationMinutes * 60_000
                    ).toISOString(),
                    exhausted: false,
                  }
                : acc.sessionWindow;

            const weeklyDurationMins = getWeeklyDurationMinutes(acc);
            const nextWeekly =
              acc.weeklyWindow.enabled && !weeklyRunning
                ? {
                    ...acc.weeklyWindow,
                    startedAt: nowIso,
                    resetAt: new Date(
                      now + weeklyDurationMins * 60_000
                    ).toISOString(),
                    exhausted: false,
                  }
                : acc.weeklyWindow;

            return {
              ...acc,
              inUse: true,
              sessionWindow: nextSession,
              weeklyWindow: nextWeekly,
            };
          }

          return { ...acc, inUse: nextInUse };
        })
      );
    },
    [settings.autoStartTimersOnUse]
  );

  const startSessionCooldown = useCallback(
    (id: string, resetAtDate: Date, startedAtDate: Date = new Date()) => {
      const now = startedAtDate.getTime();
      const nowIso = startedAtDate.toISOString();

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== id) return acc;

          // Keep an existing weekly clock running, or start it if idle & enabled
          const weeklyRunning =
            acc.weeklyWindow.resetAt &&
            Date.parse(acc.weeklyWindow.resetAt) > now;
          const nextWeekly =
            settings.autoStartTimersOnUse &&
            acc.weeklyWindow.enabled &&
            !weeklyRunning
              ? {
                  ...acc.weeklyWindow,
                  startedAt: nowIso,
                  resetAt: new Date(
                    now + getWeeklyDurationMinutes(acc) * 60_000
                  ).toISOString(),
                  exhausted: false,
                }
              : acc.weeklyWindow;

          return {
            ...acc,
            inUse: false,
            sessionWindow: {
              ...acc.sessionWindow,
              enabled: true,
              startedAt: nowIso,
              resetAt: resetAtDate.toISOString(),
              exhausted: true,
            },
            weeklyWindow: nextWeekly,
          };
        })
      );
    },
    [settings.autoStartTimersOnUse]
  );

  const startWeeklyCooldown = useCallback(
    (id: string, resetAtDate: Date, startedAtDate: Date = new Date()) => {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== id) return acc;
          return {
            ...acc,
            inUse: false,
            weeklyWindow: {
              ...acc.weeklyWindow,
              enabled: true,
              startedAt: startedAtDate.toISOString(),
              resetAt: resetAtDate.toISOString(),
              exhausted: true,
            },
          };
        })
      );
    },
    []
  );

  // Separate reset switch for 5h / Session limit (leaves Weekly clock untouched!)
  const resetSessionWindow = useCallback((id: string) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        return {
          ...acc,
          sessionWindow: {
            ...acc.sessionWindow,
            startedAt: null,
            resetAt: null,
            exhausted: false,
          },
        };
      })
    );
  }, []);

  // Separate reset switch for Weekly / Long limit (leaves Session clock untouched!)
  const resetWeeklyWindow = useCallback((id: string) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        return {
          ...acc,
          weeklyWindow: {
            ...acc.weeklyWindow,
            startedAt: null,
            resetAt: null,
            exhausted: false,
          },
        };
      })
    );
  }, []);

  // Unlocks exhausted cooldown(s) while preserving any non-exhausted running weekly/session cycle
  const resetNow = useCallback((id: string) => {
    const now = Date.now();
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        const sExhausted = isWindowExhausted(acc.sessionWindow, now);
        const wExhausted = isWindowExhausted(acc.weeklyWindow, now);
        const clearAll = !sExhausted && !wExhausted;

        return {
          ...acc,
          sessionWindow:
            sExhausted || clearAll
              ? {
                  ...acc.sessionWindow,
                  startedAt: null,
                  resetAt: null,
                  exhausted: false,
                }
              : acc.sessionWindow,
          weeklyWindow:
            wExhausted || clearAll
              ? {
                  ...acc.weeklyWindow,
                  startedAt: null,
                  resetAt: null,
                  exhausted: false,
                }
              : acc.weeklyWindow,
        };
      })
    );
  }, []);

  const replaceAllAccounts = useCallback((nextAccounts: Account[]) => {
    setAccounts(nextAccounts);
  }, []);

  const loadDemoData = useCallback(() => {
    setAccounts(createDemoAccounts(Date.now()));
  }, []);

  const clearAllAccounts = useCallback(() => {
    setAccounts([]);
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      if (typeof patch.launchAtStartup === "boolean") {
        const actual = await setLaunchAtStartup(patch.launchAtStartup);
        setSettings((prev) => ({
          ...prev,
          ...patch,
          launchAtStartup: actual,
        }));
        return;
      }
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const sendTestAlert = useCallback(async () => {
    const title = "TokenTray Alert Active";
    const body =
      "Reset alerts and 5-minute heads-up notifications are working.";
    pushToast(title, body, "ready");
    return await sendResetNotification(title, body, {
      sound: settings.notificationSound,
    });
  }, [pushToast, settings.notificationSound]);

  return {
    accounts,
    sortedAccounts,
    filteredAccounts,
    settings,
    isLoaded,
    nowMs,
    filter,
    setFilter,
    stats,
    toasts,
    dismissToast,
    addAccount,
    updateAccount,
    deleteAccount,
    toggleInUse,
    startSessionCooldown,
    startWeeklyCooldown,
    resetSessionWindow,
    resetWeeklyWindow,
    resetNow,
    replaceAllAccounts,
    loadDemoData,
    clearAllAccounts,
    updateSettings,
    sendTestAlert,
  };
}

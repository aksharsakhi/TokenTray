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
}

export function useTokenTray() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [filter, setFilter] = useState<ProviderFilter>("All");

  // Track notified reset keys (`accountId:resetAt`) so OS notification fires once per reset
  const notifiedResetsRef = useRef<Set<string>>(new Set());
  const saveTimerRef = useRef<number | null>(null);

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
            sessionWindow: { ...next.sessionWindow, startedAt: null, resetAt: null },
          };
        }
        if (
          acc.weeklyWindow.resetAt &&
          Date.parse(acc.weeklyWindow.resetAt) <= currentMs
        ) {
          next = {
            ...next,
            weeklyWindow: { ...next.weeklyWindow, startedAt: null, resetAt: null },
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

  // 1-second timer tick that checks for expired timers & fires OS notifications once per reset
  useEffect(() => {
    if (!isLoaded) return;

    const interval = window.setInterval(() => {
      const tickMs = Date.now();
      setNowMs(tickMs);

      setAccounts((prev) => {
        let changed = false;
        const notificationsToSend: Array<{ title: string; body: string }> = [];

        const updated = prev.map((acc) => {
          let nextAcc = acc;
          let sessionCleared = false;
          let weeklyCleared = false;

          if (
            acc.sessionWindow.enabled &&
            acc.sessionWindow.resetAt &&
            Date.parse(acc.sessionWindow.resetAt) <= tickMs
          ) {
            const key = `${acc.id}:session:${acc.sessionWindow.resetAt}`;
            if (
              settings.notificationsEnabled &&
              acc.notifyOnReset &&
              !notifiedResetsRef.current.has(key)
            ) {
              notifiedResetsRef.current.add(key);
              notificationsToSend.push({
                title: `${acc.label} is Ready`,
                body: `${acc.provider} (${acc.planTier}) cooldown finished.${
                  acc.profileHint ? ` Switch to ${acc.profileHint}.` : ""
                }`,
              });
            }
            nextAcc = {
              ...nextAcc,
              sessionWindow: {
                ...nextAcc.sessionWindow,
                startedAt: null,
                resetAt: null,
              },
            };
            sessionCleared = true;
            changed = true;
          }

          if (
            acc.weeklyWindow.enabled &&
            acc.weeklyWindow.resetAt &&
            Date.parse(acc.weeklyWindow.resetAt) <= tickMs
          ) {
            const key = `${acc.id}:weekly:${acc.weeklyWindow.resetAt}`;
            if (
              settings.notificationsEnabled &&
              acc.notifyOnReset &&
              !notifiedResetsRef.current.has(key)
            ) {
              notifiedResetsRef.current.add(key);
              notificationsToSend.push({
                title: `${acc.label} Weekly Cap Reset`,
                body: `${acc.provider} (${acc.planTier}) is Ready again.${
                  acc.profileHint ? ` Switch to ${acc.profileHint}.` : ""
                }`,
              });
            }
            nextAcc = {
              ...nextAcc,
              weeklyWindow: {
                ...nextAcc.weeklyWindow,
                startedAt: null,
                resetAt: null,
              },
            };
            weeklyCleared = true;
            changed = true;
          }

          if (sessionCleared || weeklyCleared) {
            return nextAcc;
          }
          return acc;
        });

        for (const n of notificationsToSend) {
          void sendResetNotification(n.title, n.body);
        }

        return changed ? updated : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isLoaded, settings.notificationsEnabled]);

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

    let nextResetAccount: Account | null = null;
    let nextResetAt: string | null = null;
    let minResetMs = Number.MAX_SAFE_INTEGER;

    for (const acc of accounts) {
      const st = deriveAccountStatus(acc, nowMs);
      if (st === "ready") readyCount++;
      else if (st === "in_use") inUseCount++;
      else if (st === "cooling_down") coolingCount++;
      else if (st === "weekly_cap") weeklyCapCount++;

      const activeReset = getActiveResetAt(acc, nowMs);
      if (activeReset) {
        const ms = Date.parse(activeReset);
        if (ms > nowMs && ms < minResetMs) {
          minResetMs = ms;
          nextResetAccount = acc;
          nextResetAt = activeReset;
        }
      }
    }

    return {
      totalCount: accounts.length,
      readyCount,
      inUseCount,
      coolingCount,
      weeklyCapCount,
      availableCount: readyCount + inUseCount,
      nextResetAccount,
      nextResetAt,
      nextResetMsRemaining:
        nextResetAt !== null ? Math.max(0, minResetMs - nowMs) : null,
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

  const toggleInUse = useCallback((id: string) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === id ? { ...acc, inUse: !acc.inUse } : acc))
    );
  }, []);

  const startSessionCooldown = useCallback(
    (id: string, resetAtDate: Date, startedAtDate: Date = new Date()) => {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== id) return acc;
          return {
            ...acc,
            inUse: false,
            sessionWindow: {
              ...acc.sessionWindow,
              enabled: true,
              startedAt: startedAtDate.toISOString(),
              resetAt: resetAtDate.toISOString(),
            },
          };
        })
      );
    },
    []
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
            },
          };
        })
      );
    },
    []
  );

  const resetNow = useCallback((id: string) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        return {
          ...acc,
          sessionWindow: {
            ...acc.sessionWindow,
            startedAt: null,
            resetAt: null,
          },
          weeklyWindow: {
            ...acc.weeklyWindow,
            startedAt: null,
            resetAt: null,
          },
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
    addAccount,
    updateAccount,
    deleteAccount,
    toggleInUse,
    startSessionCooldown,
    startWeeklyCooldown,
    resetNow,
    replaceAllAccounts,
    loadDemoData,
    clearAllAccounts,
    updateSettings,
  };
}

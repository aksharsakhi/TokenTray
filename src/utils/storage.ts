import { Account, AppSettings, TokenTrayData } from "../types/account";
import { DEFAULT_SETTINGS } from "./presets";

const STORE_FILENAME = "tokentray-data.json";
const LOCAL_STORAGE_KEY = "tokentray_local_data_v1";
const CURRENT_VERSION = 1;

export function isTauriRuntime(): boolean {
  return (
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window)
  );
}

function sanitizeAccount(raw: Partial<Account>): Account | null {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.label !== "string" || !raw.label.trim()) return null;

  const VALID_PROVIDERS = [
    "Gemini",
    "Claude",
    "ChatGPT / Codex",
    "Cursor",
    "Perplexity",
    "Grok",
    "GitHub Copilot",
    "DeepSeek",
    "Windsurf",
    "Custom",
  ] as const;

  const provider = (VALID_PROVIDERS as readonly string[]).includes(raw.provider ?? "")
    ? (raw.provider as Account["provider"])
    : "Custom";

  const weeklyDurationMinutes =
    typeof raw.weeklyWindow?.durationMinutes === "number" &&
    raw.weeklyWindow.durationMinutes > 0
      ? raw.weeklyWindow.durationMinutes
      : typeof raw.weeklyWindow?.durationDays === "number" &&
        raw.weeklyWindow.durationDays > 0
      ? raw.weeklyWindow.durationDays * 1440
      : 7 * 1440;

  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : crypto.randomUUID(),
    provider,
    planTier: typeof raw.planTier === "string" && raw.planTier ? raw.planTier : "Custom",
    label: raw.label.trim(),
    profileHint: typeof raw.profileHint === "string" ? raw.profileHint : "",
    sessionWindow: {
      enabled: raw.sessionWindow?.enabled ?? true,
      durationMinutes:
        typeof raw.sessionWindow?.durationMinutes === "number" &&
        raw.sessionWindow.durationMinutes > 0
          ? raw.sessionWindow.durationMinutes
          : 300,
      startedAt: raw.sessionWindow?.startedAt ?? null,
      resetAt: raw.sessionWindow?.resetAt ?? null,
      exhausted:
        raw.sessionWindow?.resetAt
          ? raw.sessionWindow.exhausted ?? true
          : false,
    },
    weeklyWindow: {
      enabled: raw.weeklyWindow?.enabled ?? false,
      durationMinutes: weeklyDurationMinutes,
      durationDays: Math.max(1, Math.round(weeklyDurationMinutes / 1440)),
      startedAt: raw.weeklyWindow?.startedAt ?? null,
      resetAt: raw.weeklyWindow?.resetAt ?? null,
      exhausted:
        raw.weeklyWindow?.resetAt
          ? raw.weeklyWindow.exhausted ?? true
          : false,
    },
    creditsNote: typeof raw.creditsNote === "string" ? raw.creditsNote : "",
    notifyOnReset: raw.notifyOnReset ?? true,
    inUse: raw.inUse ?? false,
  };
}

export function normalizeLoadedData(raw: unknown): TokenTrayData {
  if (!raw || typeof raw !== "object") {
    return { version: CURRENT_VERSION, accounts: [], settings: { ...DEFAULT_SETTINGS } };
  }

  const obj = raw as Record<string, unknown>;
  const rawAccounts = Array.isArray(obj.accounts) ? obj.accounts : [];
  const accounts = rawAccounts
    .map((item) => sanitizeAccount(item as Partial<Account>))
    .filter((a): a is Account => a !== null);

  const rawSettings = (obj.settings ?? {}) as Partial<AppSettings>;
  const settings: AppSettings = {
    theme:
      rawSettings.theme === "light" ||
      rawSettings.theme === "dark" ||
      rawSettings.theme === "system"
        ? rawSettings.theme
        : DEFAULT_SETTINGS.theme,
    notificationsEnabled:
      typeof rawSettings.notificationsEnabled === "boolean"
        ? rawSettings.notificationsEnabled
        : DEFAULT_SETTINGS.notificationsEnabled,
    notifyPreReset:
      typeof rawSettings.notifyPreReset === "boolean"
        ? rawSettings.notifyPreReset
        : DEFAULT_SETTINGS.notifyPreReset,
    notificationSound:
      typeof rawSettings.notificationSound === "boolean"
        ? rawSettings.notificationSound
        : DEFAULT_SETTINGS.notificationSound,
    autoStartTimersOnUse:
      typeof rawSettings.autoStartTimersOnUse === "boolean"
        ? rawSettings.autoStartTimersOnUse
        : DEFAULT_SETTINGS.autoStartTimersOnUse,
    launchAtStartup:
      typeof rawSettings.launchAtStartup === "boolean"
        ? rawSettings.launchAtStartup
        : DEFAULT_SETTINGS.launchAtStartup,
  };

  return {
    version: CURRENT_VERSION,
    accounts,
    settings,
  };
}

export async function loadAppData(): Promise<TokenTrayData> {
  if (isTauriRuntime()) {
    try {
      const { load } = await import("@tauri-apps/plugin-store");
      const store = await load(STORE_FILENAME, { autoSave: false });
      const accounts = (await store.get<Account[]>("accounts")) ?? [];
      const settings = (await store.get<AppSettings>("settings")) ?? DEFAULT_SETTINGS;
      return normalizeLoadedData({ version: CURRENT_VERSION, accounts, settings });
    } catch (err) {
      console.warn("Failed to load Tauri store, falling back to localStorage:", err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return { version: CURRENT_VERSION, accounts: [], settings: { ...DEFAULT_SETTINGS } };
    }
    return normalizeLoadedData(JSON.parse(raw));
  } catch {
    return { version: CURRENT_VERSION, accounts: [], settings: { ...DEFAULT_SETTINGS } };
  }
}

export async function saveAppData(data: TokenTrayData): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const { load } = await import("@tauri-apps/plugin-store");
      const store = await load(STORE_FILENAME, { autoSave: false });
      await store.set("version", data.version);
      await store.set("accounts", data.accounts);
      await store.set("settings", data.settings);
      await store.save();
      return;
    } catch (err) {
      console.warn("Failed to save to Tauri store, falling back to localStorage:", err);
    }
  }

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
  }
}

export async function exportAccountsToFile(accounts: Account[]): Promise<boolean> {
  const payload = JSON.stringify(
    {
      app: "TokenTray",
      exportedAt: new Date().toISOString(),
      version: CURRENT_VERSION,
      accounts,
    },
    null,
    2
  );

  if (isTauriRuntime()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { writeTextFile } = await import("@tauri-apps/plugin-fs");
    const filePath = await save({
      title: "Export TokenTray Accounts",
      defaultPath: `tokentray-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!filePath) return false;
    await writeTextFile(filePath, payload);
    return true;
  }

  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tokentray-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

export async function importAccountsFromFile(): Promise<Account[] | null> {
  if (isTauriRuntime()) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const { readTextFile } = await import("@tauri-apps/plugin-fs");
    const selected = await open({
      title: "Import TokenTray Accounts",
      multiple: false,
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!selected || Array.isArray(selected)) return null;
    const text = await readTextFile(selected);
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.accounts;
    if (!Array.isArray(list)) {
      throw new Error("Invalid backup format: expected an accounts array.");
    }
    return normalizeLoadedData({ accounts: list }).accounts;
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : parsed?.accounts;
        if (!Array.isArray(list)) {
          reject(new Error("Invalid backup format: expected an accounts array."));
          return;
        }
        resolve(normalizeLoadedData({ accounts: list }).accounts);
      } catch (err) {
        reject(err);
      }
    };
    input.click();
  });
}

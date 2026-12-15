export type Provider =
  | "Gemini"
  | "Claude"
  | "ChatGPT / Codex"
  | "Cursor"
  | "Perplexity"
  | "Grok"
  | "GitHub Copilot"
  | "DeepSeek"
  | "Windsurf"
  | "Custom";

export type AccountStatus = "in_use" | "ready" | "cooling_down" | "weekly_cap";

export type ThemePreference = "system" | "light" | "dark";

export interface SessionWindow {
  enabled: boolean;
  durationMinutes: number;
  startedAt?: string | null;
  resetAt: string | null;
  /** true = limit exhausted (Cooling Down); false/unset with resetAt = running window while usable */
  exhausted?: boolean;
}

export interface WeeklyWindow {
  enabled: boolean;
  /** Total duration in minutes (supports days + hours, e.g. 2d 14h = 3720m, 7d = 10080m) */
  durationMinutes?: number;
  /** Legacy fallback in days */
  durationDays?: number;
  startedAt?: string | null;
  resetAt: string | null;
  /** true = weekly/long cap exhausted (Locked Out); false = cycle clock running while usable */
  exhausted?: boolean;
}

export interface Account {
  id: string;
  provider: Provider;
  planTier: string;
  label: string;
  profileHint: string;
  sessionWindow: SessionWindow;
  weeklyWindow: WeeklyWindow;
  creditsNote: string;
  notifyOnReset: boolean;
  inUse: boolean;
}

export interface AppSettings {
  theme: ThemePreference;
  notificationsEnabled: boolean;
  notifyPreReset: boolean;
  notificationSound: boolean;
  autoStartTimersOnUse: boolean;
  launchAtStartup: boolean;
}

export interface TokenTrayData {
  version: number;
  accounts: Account[];
  settings: AppSettings;
}

export type ProviderFilter = "All" | Provider;

export interface PlanPreset {
  provider: Provider;
  planTier: string;
  sessionEnabled: boolean;
  sessionDurationMinutes: number;
  weeklyEnabled: boolean;
  /** Default weekly/long cap duration in minutes (e.g. 7d = 10080, 30d = 43200) */
  weeklyDurationMinutes: number;
  description: string;
}

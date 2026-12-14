export type Provider = "Gemini" | "Claude" | "ChatGPT / Codex" | "Custom";

export type AccountStatus = "in_use" | "ready" | "cooling_down" | "weekly_cap";

export type ThemePreference = "system" | "light" | "dark";

export interface SessionWindow {
  enabled: boolean;
  durationMinutes: number;
  startedAt?: string | null;
  resetAt: string | null;
}

export interface WeeklyWindow {
  enabled: boolean;
  durationDays?: number;
  startedAt?: string | null;
  resetAt: string | null;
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
  weeklyDurationDays: number;
  description: string;
}

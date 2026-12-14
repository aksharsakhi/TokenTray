import { Account, AppSettings, PlanPreset, Provider } from "../types/account";

export const PROVIDERS: Provider[] = [
  "Gemini",
  "Claude",
  "ChatGPT / Codex",
  "Custom",
];

export const PLAN_PRESETS: PlanPreset[] = [
  // Gemini
  {
    provider: "Gemini",
    planTier: "Free",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Gemini",
    planTier: "AI Plus",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Gemini",
    planTier: "AI Pro",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Gemini",
    planTier: "AI Ultra",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },

  // Claude
  {
    provider: "Claude",
    planTier: "Free",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Claude",
    planTier: "Pro",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Claude",
    planTier: "Max",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "Claude",
    planTier: "Ultra",
    sessionEnabled: false,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    description: "Weekly cap only (5h session off)",
  },

  // ChatGPT / Codex
  {
    provider: "ChatGPT / Codex",
    planTier: "Plus",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "5h session window + optional weekly cap",
  },
  {
    provider: "ChatGPT / Codex",
    planTier: "Pro",
    sessionEnabled: false,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    description: "Weekly cap only (5h session off)",
  },

  // Custom
  {
    provider: "Custom",
    planTier: "Custom",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    description: "Custom reset duration or exact reset time",
  },
];

export function getPresetsForProvider(provider: Provider): PlanPreset[] {
  return PLAN_PRESETS.filter((p) => p.provider === provider);
}

export function getPreset(provider: Provider, planTier: string): PlanPreset | undefined {
  return PLAN_PRESETS.find(
    (p) => p.provider === provider && p.planTier === planTier
  );
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  notificationsEnabled: true,
  launchAtStartup: false,
};

export function createDemoAccounts(nowMs: number = Date.now()): Account[] {
  const minsFromNow = (m: number) => new Date(nowMs + m * 60_000).toISOString();
  const minsAgo = (m: number) => new Date(nowMs - m * 60_000).toISOString();

  return [
    {
      id: "demo-gemini-pro-1",
      provider: "Gemini",
      planTier: "AI Pro",
      label: "akshar.work@gmail.com",
      profileHint: "Arc Work",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: null,
        resetAt: null,
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "Primary coding",
      notifyOnReset: true,
      inUse: true,
    },
    {
      id: "demo-gemini-pro-2",
      provider: "Gemini",
      planTier: "AI Pro",
      label: "Gemini Pro #2",
      profileHint: "Chrome Profile 2",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: null,
        resetAt: null,
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "2 banked resets",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-gemini-pro-3",
      provider: "Gemini",
      planTier: "AI Pro",
      label: "Gemini Pro #3",
      profileHint: "Chrome Profile 3",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: minsAgo(276),
        resetAt: minsFromNow(24),
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-gemini-free-1",
      provider: "Gemini",
      planTier: "Free",
      label: "akshar.personal@gmail.com",
      profileHint: "Safari",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: null,
        resetAt: null,
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-gemini-free-2",
      provider: "Gemini",
      planTier: "Free",
      label: "Gemini Free #2",
      profileHint: "Chrome Profile 4",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: null,
        resetAt: null,
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-gemini-free-3",
      provider: "Gemini",
      planTier: "Free",
      label: "Gemini Free #3",
      profileHint: "Firefox",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: minsAgo(195),
        resetAt: minsFromNow(105),
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-gemini-free-4",
      provider: "Gemini",
      planTier: "Free",
      label: "Gemini Free #4",
      profileHint: "Edge Dev",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: minsAgo(60),
        resetAt: minsFromNow(240),
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-codex-1",
      provider: "ChatGPT / Codex",
      planTier: "Plus",
      label: "akshar.dev@outlook.com",
      profileHint: "CLI / Codex",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: null,
        resetAt: null,
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "$15 credits left",
      notifyOnReset: true,
      inUse: false,
    },
    {
      id: "demo-claude-pro-1",
      provider: "Claude",
      planTier: "Pro",
      label: "claude.studio@icloud.com",
      profileHint: "Arc Personal",
      sessionWindow: {
        enabled: true,
        durationMinutes: 300,
        startedAt: minsAgo(200),
        resetAt: minsFromNow(100),
      },
      weeklyWindow: {
        enabled: false,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
  ];
}

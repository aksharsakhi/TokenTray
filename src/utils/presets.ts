import { Account, AppSettings, PlanPreset, Provider } from "../types/account";

export const PROVIDERS: Provider[] = [
  "Gemini",
  "Claude",
  "ChatGPT / Codex",
  "Custom",
];

export const PLAN_PRESETS: PlanPreset[] = [
  // Gemini (Google AI)
  {
    provider: "Gemini",
    planTier: "Free",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling compute window + weekly cap · baseline limit",
  },
  {
    provider: "Gemini",
    planTier: "AI Plus",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling compute window + weekly cap · 2× compute allowance",
  },
  {
    provider: "Gemini",
    planTier: "AI Pro",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling compute window + weekly cap · 4× compute allowance",
  },
  {
    provider: "Gemini",
    planTier: "AI Ultra",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling compute window + weekly cap · 5×–20× Pro allowance",
  },
  {
    provider: "Gemini",
    planTier: "AI Studio",
    sessionEnabled: true,
    sessionDurationMinutes: 1440,
    weeklyEnabled: false,
    weeklyDurationDays: 7,
    description: "24h daily API free-tier ceiling (resets midnight PT)",
  },

  // Claude (Anthropic)
  {
    provider: "Claude",
    planTier: "Free",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    weeklyDurationDays: 7,
    description: "5h rolling session window shared across web & app",
  },
  {
    provider: "Claude",
    planTier: "Pro",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling session + weekly cap (1× baseline across Claude & Code)",
  },
  {
    provider: "Claude",
    planTier: "Max (5x)",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling session + weekly cap (5× Pro usage pool)",
  },
  {
    provider: "Claude",
    planTier: "Ultra",
    sessionEnabled: false,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "Weekly cap only (10×–20× Pro · removes 5h session lock)",
  },

  // ChatGPT / Codex (OpenAI)
  {
    provider: "ChatGPT / Codex",
    planTier: "Free",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    weeklyDurationDays: 7,
    description: "5h rolling reasoning & message window",
  },
  {
    provider: "ChatGPT / Codex",
    planTier: "Plus",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "5h rolling Codex/Work window + weekly agentic cap",
  },
  {
    provider: "ChatGPT / Codex",
    planTier: "Pro",
    sessionEnabled: false,
    sessionDurationMinutes: 300,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "Weekly/capacity cap only (no 5h Codex window throttle)",
  },
  {
    provider: "ChatGPT / Codex",
    planTier: "Team",
    sessionEnabled: true,
    sessionDurationMinutes: 180,
    weeklyEnabled: true,
    weeklyDurationDays: 7,
    description: "3h workspace rolling window + weekly capacity cap",
  },

  // Custom
  {
    provider: "Custom",
    planTier: "Custom",
    sessionEnabled: true,
    sessionDurationMinutes: 300,
    weeklyEnabled: false,
    weeklyDurationDays: 7,
    description: "Set any custom cooling period (hours, minutes, or days)",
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
  theme: "dark",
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
        startedAt: minsAgo(60 * 24 * 4),
        resetAt: minsFromNow(60 * 24 * 3),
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
        enabled: true,
        durationDays: 7,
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
        enabled: true,
        durationDays: 7,
        startedAt: null,
        resetAt: null,
      },
      creditsNote: "",
      notifyOnReset: true,
      inUse: false,
    },
  ];
}

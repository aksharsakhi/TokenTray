import { beforeEach, describe, expect, it } from "vitest";
import { createDemoAccounts, getPreset, PROVIDERS } from "../utils/presets";
import { loadAppData, normalizeLoadedData, saveAppData } from "../utils/storage";
import { formatWindowDurationBadge, getWeeklyDurationMinutes } from "../utils/time";

describe("plan presets and demo accounts", () => {
  it("supports all 10 providers with researched defaults and weekly/monthly caps", () => {
    expect(PROVIDERS).toHaveLength(10);
    expect(PROVIDERS).toContain("Cursor");
    expect(PROVIDERS).toContain("Perplexity");
    expect(PROVIDERS).toContain("Grok");
    expect(PROVIDERS).toContain("GitHub Copilot");
    expect(PROVIDERS).toContain("DeepSeek");
    expect(PROVIDERS).toContain("Windsurf");

    const geminiPro = getPreset("Gemini", "AI Pro");
    expect(geminiPro?.sessionEnabled).toBe(true);
    expect(geminiPro?.sessionDurationMinutes).toBe(300);
    expect(geminiPro?.weeklyDurationMinutes).toBe(7 * 1440);

    const cursorPro = getPreset("Cursor", "Pro");
    expect(cursorPro?.sessionEnabled).toBe(true);
    expect(cursorPro?.weeklyDurationMinutes).toBe(30 * 1440);

    const grokSuper = getPreset("Grok", "SuperGrok");
    expect(grokSuper?.sessionEnabled).toBe(true);
    expect(grokSuper?.sessionDurationMinutes).toBe(120);
    expect(grokSuper?.weeklyEnabled).toBe(true);

    const aiStudio = getPreset("Gemini", "AI Studio");
    expect(aiStudio?.sessionEnabled).toBe(true);
    expect(aiStudio?.sessionDurationMinutes).toBe(1440);

    const claudeMax = getPreset("Claude", "Max (5x)");
    expect(claudeMax?.sessionEnabled).toBe(true);
    expect(claudeMax?.weeklyEnabled).toBe(true);

    const claudeUltra = getPreset("Claude", "Ultra");
    expect(claudeUltra?.sessionEnabled).toBe(false);
    expect(claudeUltra?.weeklyEnabled).toBe(true);

    const gptPro = getPreset("ChatGPT / Codex", "Pro");
    expect(gptPro?.sessionEnabled).toBe(false);
    expect(gptPro?.weeklyEnabled).toBe(true);

    const gptTeam = getPreset("ChatGPT / Codex", "Team");
    expect(gptTeam?.sessionEnabled).toBe(true);
    expect(gptTeam?.sessionDurationMinutes).toBe(180);
  });

  it("formats and normalizes days + hours weekly limits accurately", () => {
    const mins = 2 * 1440 + 14 * 60;
    expect(formatWindowDurationBadge(mins)).toBe("2d 14h");
    expect(formatWindowDurationBadge(7 * 1440)).toBe("7d");

    const normalized = normalizeLoadedData({
      accounts: [
        {
          label: "Legacy 5d",
          provider: "Gemini",
          weeklyWindow: { enabled: true, durationDays: 5 },
        },
        {
          label: "Exact 2d 14h",
          provider: "Gemini",
          weeklyWindow: { enabled: true, durationMinutes: mins },
        },
      ],
    });
    expect(getWeeklyDurationMinutes(normalized.accounts[0])).toBe(5 * 1440);
    expect(getWeeklyDurationMinutes(normalized.accounts[1])).toBe(mins);
  });

  it("generates the 9 realistic demo accounts", () => {
    const demo = createDemoAccounts(Date.now());
    expect(demo).toHaveLength(9);
    expect(demo.filter((a) => a.provider === "Gemini" && a.planTier === "AI Pro")).toHaveLength(3);
    expect(demo.filter((a) => a.provider === "Gemini" && a.planTier === "Free")).toHaveLength(4);
    expect(demo.filter((a) => a.provider === "ChatGPT / Codex")).toHaveLength(1);
    expect(demo.filter((a) => a.provider === "Claude" && a.planTier === "Pro")).toHaveLength(1);
  });
});

describe("local storage persistence", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("sanitizes malformed data safely", () => {
    const normalized = normalizeLoadedData({
      accounts: [
        { label: "Valid", provider: "Claude", planTier: "Pro" },
        { label: "" },
        null,
      ],
      settings: { theme: "dark", notificationsEnabled: false },
    });
    expect(normalized.accounts).toHaveLength(1);
    expect(normalized.accounts[0].label).toBe("Valid");
    expect(normalized.settings.theme).toBe("dark");
    expect(normalized.settings.notificationsEnabled).toBe(false);
  });

  it("saves and reloads accounts and settings locally without passwords", async () => {
    const demo = createDemoAccounts();
    await saveAppData({
      version: 1,
      accounts: demo,
      settings: {
        theme: "light",
        notificationsEnabled: true,
        notifyPreReset: true,
        notificationSound: true,
        autoStartTimersOnUse: true,
        launchAtStartup: false,
      },
    });
    const loaded = await loadAppData();
    expect(loaded.accounts).toHaveLength(9);
    expect(loaded.settings.theme).toBe("light");
    expect(loaded.settings.autoStartTimersOnUse).toBe(true);
  });
});

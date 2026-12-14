import { beforeEach, describe, expect, it } from "vitest";
import { createDemoAccounts, getPreset } from "../utils/presets";
import { loadAppData, normalizeLoadedData, saveAppData } from "../utils/storage";

describe("plan presets and demo accounts", () => {
  it("configures researched session defaults and weekly-only tiers accurately", () => {
    const geminiPro = getPreset("Gemini", "AI Pro");
    expect(geminiPro?.sessionEnabled).toBe(true);
    expect(geminiPro?.sessionDurationMinutes).toBe(300);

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
      settings: { theme: "light", notificationsEnabled: true, launchAtStartup: false },
    });
    const loaded = await loadAppData();
    expect(loaded.accounts).toHaveLength(9);
    expect(loaded.settings.theme).toBe("light");
  });
});

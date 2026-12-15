(function () {
  "use strict";

  // =========================================================================
  // 1. Authentic Provider SVG Artwork (mirrors src/components/ProviderIcon.tsx)
  // =========================================================================
  function providerSvg(provider, px) {
    var size = px || 16;
    if (provider === "Gemini") {
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="-1 -1 26 26" fill="none" aria-hidden="true">' +
        '<path d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" fill="url(#tokentray-gemini-grad)"/>' +
        "</svg>"
      );
    }
    if (provider === "Claude") {
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="-1 -1 26 26" fill="none" aria-hidden="true">' +
        '<path fill="#D97757" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/>' +
        "</svg>"
      );
    }
    if (provider === "ChatGPT / Codex") {
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="-1 -1 26 26" fill="none" aria-hidden="true">' +
        '<path fill="#10A37F" d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z"/>' +
        "</svg>"
      );
    }
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-secondary)" aria-hidden="true">' +
      '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/>' +
      '<line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/>' +
      '<line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/>' +
      '<line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/>' +
      '<line x1="16" x2="16" y1="18" y2="22"/>' +
      "</svg>"
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // =========================================================================
  // 2. Plan Presets (mirrors src/utils/presets.ts)
  // =========================================================================
  var PLAN_PRESETS = [
    { provider: "Gemini", planTier: "Free", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling compute window · baseline limit + optional weekly cap" },
    { provider: "Gemini", planTier: "AI Plus", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling compute window · 2× compute allowance + weekly cap" },
    { provider: "Gemini", planTier: "AI Pro", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling compute window · 4× compute allowance + weekly cap" },
    { provider: "Gemini", planTier: "AI Ultra", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling compute window · 5×–20× Pro allowance + weekly cap" },
    { provider: "Gemini", planTier: "AI Studio", sessionEnabled: true, sessionDurationMinutes: 1440, weeklyEnabled: false, description: "24h daily API free-tier ceiling (resets midnight PT)" },

    { provider: "Claude", planTier: "Free", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling session window shared across web & app" },
    { provider: "Claude", planTier: "Pro", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: true, description: "5h rolling session + weekly cap (1× baseline across Claude & Code)" },
    { provider: "Claude", planTier: "Max (5x)", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: true, description: "5h rolling session + weekly cap (5× Pro usage pool)" },
    { provider: "Claude", planTier: "Ultra", sessionEnabled: false, sessionDurationMinutes: 300, weeklyEnabled: true, description: "Weekly cap only (10×–20× Pro · removes 5h session lock)" },

    { provider: "ChatGPT / Codex", planTier: "Free", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "5h rolling reasoning & message window" },
    { provider: "ChatGPT / Codex", planTier: "Plus", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: true, description: "5h rolling Codex/Work window + weekly agentic cap" },
    { provider: "ChatGPT / Codex", planTier: "Pro", sessionEnabled: false, sessionDurationMinutes: 300, weeklyEnabled: true, description: "Weekly/capacity cap only (no 5h Codex window throttle)" },
    { provider: "ChatGPT / Codex", planTier: "Team", sessionEnabled: true, sessionDurationMinutes: 180, weeklyEnabled: true, description: "3h workspace rolling window + weekly capacity cap" },

    { provider: "Custom", planTier: "Custom", sessionEnabled: true, sessionDurationMinutes: 300, weeklyEnabled: false, description: "Set any custom cooling period (hours, minutes, or days)" }
  ];

  function getPresetsForProvider(provider) {
    return PLAN_PRESETS.filter(function (p) { return p.provider === provider; });
  }

  function getPreset(provider, planTier) {
    return PLAN_PRESETS.find(function (p) { return p.provider === provider && p.planTier === planTier; });
  }

  // =========================================================================
  // 3. Time & Status Engine (mirrors src/utils/time.ts)
  // =========================================================================
  function deriveAccountStatus(account, nowMs) {
    if (account.weeklyWindow.enabled && account.weeklyWindow.resetAt && Date.parse(account.weeklyWindow.resetAt) > nowMs) {
      return "weekly_cap";
    }
    if (account.sessionWindow.enabled && account.sessionWindow.resetAt && Date.parse(account.sessionWindow.resetAt) > nowMs) {
      return "cooling_down";
    }
    if (account.inUse) {
      return "in_use";
    }
    return "ready";
  }

  function getActiveResetAt(account, nowMs) {
    var st = deriveAccountStatus(account, nowMs);
    if (st === "weekly_cap") return account.weeklyWindow.resetAt;
    if (st === "cooling_down") return account.sessionWindow.resetAt;
    return null;
  }

  var STATUS_RANK = { in_use: 0, ready: 1, cooling_down: 2, weekly_cap: 3 };

  function sortAccounts(list, nowMs) {
    return list.slice().sort(function (a, b) {
      var stA = deriveAccountStatus(a, nowMs);
      var stB = deriveAccountStatus(b, nowMs);
      var rankDiff = STATUS_RANK[stA] - STATUS_RANK[stB];
      if (rankDiff !== 0) return rankDiff;
      if (stA === "cooling_down" || stA === "weekly_cap") {
        var resetA = getActiveResetAt(a, nowMs);
        var resetB = getActiveResetAt(b, nowMs);
        var tA = resetA ? Date.parse(resetA) : Number.MAX_SAFE_INTEGER;
        var tB = resetB ? Date.parse(resetB) : Number.MAX_SAFE_INTEGER;
        if (tA !== tB) return tA - tB;
      }
      return a.label.localeCompare(b.label, undefined, { sensitivity: "base" });
    });
  }

  function formatCountdown(msRemaining) {
    var totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    var pad = function (n) { return String(n).padStart(2, "0"); };
    if (days > 0) {
      return days + "d " + pad(hours) + ":" + pad(minutes) + ":" + pad(seconds);
    }
    return pad(hours) + ":" + pad(minutes) + ":" + pad(seconds);
  }

  function formatCompactDuration(msRemaining) {
    var totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    if (days > 0) return hours > 0 ? days + "d " + hours + "h" : days + "d";
    if (hours > 0) return minutes > 0 ? hours + "h " + minutes + "m" : hours + "h";
    if (minutes > 0) return minutes + "m " + seconds + "s";
    return seconds + "s";
  }

  function formatResetClockTime(iso, nowMs) {
    var date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "Invalid time";
    var now = new Date(nowMs || Date.now());
    var isSameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    var tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    var isTomorrow =
      date.getFullYear() === tomorrow.getFullYear() &&
      date.getMonth() === tomorrow.getMonth() &&
      date.getDate() === tomorrow.getDate();

    var timeStr = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (isSameDay) return "Ready at " + timeStr;
    if (isTomorrow) return "Tomorrow " + timeStr;

    var dateStr = date.toLocaleDateString([], { month: "short", day: "numeric" });
    return dateStr + ", " + timeStr;
  }

  function computeProgressPercent(startedAt, resetAt, fallbackDurationMinutes, nowMs) {
    if (!resetAt) return 100;
    var endMs = Date.parse(resetAt);
    if (Number.isNaN(endMs)) return 0;
    var startMs = startedAt ? Date.parse(startedAt) : NaN;
    if (Number.isNaN(startMs) || startMs >= endMs) {
      startMs = endMs - Math.max(1, fallbackDurationMinutes) * 60000;
    }
    var total = endMs - startMs;
    if (total <= 0) return 100;
    var elapsed = nowMs - startMs;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  }

  function parseFlexibleResetInput(raw, nowMs) {
    var input = String(raw || "").trim();
    if (!input) return null;
    var refMs = nowMs || Date.now();

    var durationTokenRegex = /(\d+(?:\.\d+)?)\s*(d|days?|h|hrs?|hours?|m|mins?|minutes?|s|secs?|seconds?)/gi;
    var durationMatches = Array.from(input.matchAll(durationTokenRegex));
    var stripped = input.replace(durationTokenRegex, "").replace(/[\s,]+/g, "");
    if (durationMatches.length > 0 && stripped === "") {
      var totalMs = 0;
      for (var i = 0; i < durationMatches.length; i++) {
        var m = durationMatches[i];
        var val = parseFloat(m[1]);
        var unit = m[2].toLowerCase();
        if (unit.startsWith("d")) totalMs += val * 86400000;
        else if (unit.startsWith("h")) totalMs += val * 3600000;
        else if (unit.startsWith("m")) totalMs += val * 60000;
        else if (unit.startsWith("s")) totalMs += val * 1000;
      }
      if (totalMs > 0) {
        return { date: new Date(refMs + totalMs), kind: "duration" };
      }
    }

    var clockRegex = /^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i;
    var clockMatch = input.match(clockRegex);
    if (clockMatch) {
      var hours = parseInt(clockMatch[1], 10);
      var minutes = clockMatch[2] ? parseInt(clockMatch[2], 10) : 0;
      var meridiem = clockMatch[3] ? clockMatch[3].toLowerCase() : null;

      if (minutes < 0 || minutes > 59) return null;
      if (meridiem) {
        if (hours < 1 || hours > 12) return null;
        if (meridiem === "am" && hours === 12) hours = 0;
        if (meridiem === "pm" && hours !== 12) hours += 12;
      } else {
        if (hours < 0 || hours > 23) return null;
      }

      var candidate = new Date(refMs);
      candidate.setHours(hours, minutes, 0, 0);
      if (candidate.getTime() <= refMs + 5000) {
        candidate.setDate(candidate.getDate() + 1);
      }
      return { date: candidate, kind: "clock" };
    }

    var parsed = Date.parse(input);
    if (!Number.isNaN(parsed) && parsed > refMs) {
      return { date: new Date(parsed), kind: "clock" };
    }

    return null;
  }

  function toDateKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // =========================================================================
  // 4. Initial Demo Dataset
  // =========================================================================
  function createInitialAccounts(nowMs) {
    var minsFromNow = function (m) { return new Date(nowMs + m * 60000).toISOString(); };
    var minsAgo = function (m) { return new Date(nowMs - m * 60000).toISOString(); };

    return [
      {
        id: "demo-gemini-pro-1",
        provider: "Gemini",
        planTier: "AI Pro",
        label: "akshar.work@gmail.com",
        profileHint: "Arc Work",
        sessionWindow: { enabled: true, durationMinutes: 300, startedAt: null, resetAt: null },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: null, resetAt: null },
        creditsNote: "Primary coding",
        notifyOnReset: true,
        inUse: true
      },
      {
        id: "demo-codex-1",
        provider: "ChatGPT / Codex",
        planTier: "Plus",
        label: "akshar.dev@outlook.com",
        profileHint: "CLI / Codex",
        sessionWindow: { enabled: true, durationMinutes: 300, startedAt: null, resetAt: null },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: null, resetAt: null },
        creditsNote: "$15 credits left",
        notifyOnReset: true,
        inUse: false
      },
      {
        id: "demo-gemini-pro-2",
        provider: "Gemini",
        planTier: "AI Pro",
        label: "Gemini Pro #2",
        profileHint: "Chrome Profile 2",
        sessionWindow: { enabled: true, durationMinutes: 300, startedAt: null, resetAt: null },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: null, resetAt: null },
        creditsNote: "2 banked resets",
        notifyOnReset: true,
        inUse: false
      },
      {
        id: "demo-custom-1",
        provider: "Custom",
        planTier: "Custom",
        label: "Cursor / Local API",
        profileHint: "Terminal",
        sessionWindow: { enabled: true, durationMinutes: 120, startedAt: null, resetAt: null },
        weeklyWindow: { enabled: false, durationDays: 7, startedAt: null, resetAt: null },
        creditsNote: "2h rolling cap",
        notifyOnReset: true,
        inUse: false
      },
      {
        id: "demo-claude-pro-1",
        provider: "Claude",
        planTier: "Pro",
        label: "claude.studio@icloud.com",
        profileHint: "Arc Personal",
        sessionWindow: { enabled: true, durationMinutes: 300, startedAt: minsAgo(275.8), resetAt: minsFromNow(24.2) },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: null, resetAt: null },
        creditsNote: "",
        notifyOnReset: true,
        inUse: false
      },
      {
        id: "demo-gemini-free-3",
        provider: "Gemini",
        planTier: "Free",
        label: "Gemini Free #3",
        profileHint: "Firefox",
        sessionWindow: { enabled: true, durationMinutes: 300, startedAt: minsAgo(195), resetAt: minsFromNow(105) },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: minsAgo(4320), resetAt: minsFromNow(5760) },
        creditsNote: "",
        notifyOnReset: true,
        inUse: false
      },
      {
        id: "demo-codex-pro-1",
        provider: "ChatGPT / Codex",
        planTier: "Pro",
        label: "codex.pro@studio.dev",
        profileHint: "Terminal Pro",
        sessionWindow: { enabled: false, durationMinutes: 300, startedAt: null, resetAt: null },
        weeklyWindow: { enabled: true, durationDays: 7, startedAt: minsAgo(3600), resetAt: minsFromNow(6480) },
        creditsNote: "Weekly cap only",
        notifyOnReset: true,
        inUse: false
      }
    ];
  }

  // =========================================================================
  // 5. Application & Finish State
  // =========================================================================
  var FINISH_LABELS = {
    midnight: "Midnight Navy",
    cobalt: "Deep Cobalt",
    obsidian: "Obsidian",
    arctic: "Arctic Light"
  };

  var nowBoot = new Date();
  var initialFinish = document.documentElement.getAttribute("data-finish") || "midnight";

  var state = {
    finish: initialFinish,
    lastDarkFinish: initialFinish === "arctic" ? "midnight" : initialFinish,
    accounts: createInitialAccounts(Date.now()),
    providerFilter: "All",
    hoverProvider: null,
    statusFilter: "all",
    searchQuery: "",
    sidebarOpen: true,
    openPopoverId: null,
    popoverDraft: "",
    copiedId: null,
    trayOpen: false,
    activePresetProvider: "Gemini",
    modalProvider: "Gemini",
    modalPlanTier: "AI Pro",
    pgExpr: "2h 15m",
    pgTargetIso: new Date(Date.now() + 135 * 60000).toISOString(),
    pgKind: "duration",
    isHoveringStage: false,
    calYear: nowBoot.getFullYear(),
    calMonth: nowBoot.getMonth(),
    calDateKey: toDateKey(nowBoot)
  };

  var STATUS_META = {
    in_use: { label: "In Use", color: "var(--status-in-use)", dot: "var(--status-in-use-dot)", bg: "var(--status-in-use-bg)" },
    ready: { label: "Ready", color: "var(--status-ready)", dot: "var(--status-ready-dot)", bg: "var(--status-ready-bg)" },
    cooling_down: { label: "Cooling Down", color: "var(--status-cooling)", dot: "var(--status-cooling-dot)", bg: "var(--status-cooling-bg)" },
    weekly_cap: { label: "Weekly Cap", color: "var(--status-weekly)", dot: "var(--status-weekly-dot)", bg: "var(--status-weekly-bg)" }
  };

  // =========================================================================
  // 6. Dynamic Finishes, Provider Aura, Scroll Motion & Release API
  // =========================================================================
  function updateThemeIcons() {
    var isDark = document.documentElement.classList.contains("dark");
    var sunSvg =
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
    var moonSvg = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';

    var navIcon = document.getElementById("themeToggleIcon");
    if (navIcon) navIcon.innerHTML = isDark ? sunSvg : moonSvg;

    var stageBtn = document.getElementById("stageThemeBtn");
    if (stageBtn) {
      stageBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (isDark ? sunSvg : moonSvg) +
        "</svg>";
    }
  }

  function applyFinish(finish) {
    if (!FINISH_LABELS[finish]) finish = "midnight";
    state.finish = finish;
    if (finish !== "arctic") state.lastDarkFinish = finish;

    document.documentElement.setAttribute("data-finish", finish);
    document.documentElement.classList.toggle("dark", finish !== "arctic");

    try {
      localStorage.setItem("tokentray_site_finish", finish);
      localStorage.setItem("tokentray_site_theme", finish === "arctic" ? "light" : "dark");
    } catch (e) {}

    var labelEl = document.getElementById("activeFinishName");
    if (labelEl) labelEl.textContent = FINISH_LABELS[finish];

    document.querySelectorAll("#heroFinishSwitcher .finish-dot").forEach(function (dot) {
      var active = dot.getAttribute("data-finish") === finish;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-checked", String(active));
    });

    updateThemeIcons();
    renderJsonInspector();
  }

  function toggleTheme() {
    if (state.finish === "arctic") {
      applyFinish(state.lastDarkFinish || "midnight");
    } else {
      applyFinish("arctic");
    }
  }

  function syncStageAura() {
    var shell = document.getElementById("stageShell");
    if (!shell) return;
    var aura = state.hoverProvider || (state.providerFilter !== "All" ? state.providerFilter : "All");
    shell.setAttribute("data-provider-aura", aura);
  }

  function setupScrollReactiveAtmosphere() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tiles = document.querySelectorAll(".reveal-tile");

    if (reduced || typeof IntersectionObserver === "undefined") {
      tiles.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    tiles.forEach(function (el) { io.observe(el); });

    // Leaf-node GPU scroll parallax on ambient orbs (no CSS var inheritance)
    var orb1 = document.getElementById("ambientOrbPrimary");
    var orb2 = document.getElementById("ambientOrbSecondary");
    if (!orb1 || !orb2) return;

    var ticking = false;
    var updateOrbs = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / maxScroll));
      var shiftX1 = Math.sin(p * Math.PI) * 55;
      var shiftY1 = p * 80;
      var shiftX2 = -p * 70;
      var shiftY2 = p * 120;
      orb1.style.transform = "translate3d(calc(-50% + " + shiftX1.toFixed(1) + "px), " + shiftY1.toFixed(1) + "px, 0)";
      orb2.style.transform = "translate3d(" + shiftX2.toFixed(1) + "px, " + shiftY2.toFixed(1) + "px, 0)";
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateOrbs);
        }
      },
      { passive: true }
    );
  }

  function applyOsAwareness() {
    var ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || "";
    var isWin = /win/i.test(ua);

    var heroMac = document.getElementById("heroMacBtn");
    var heroWin = document.getElementById("heroWinBtn");
    var ctaRow = document.getElementById("heroCtaRow");
    var cardMac = document.getElementById("dlCardMac");
    var cardWin = document.getElementById("dlCardWin");

    if (isWin && heroMac && heroWin && ctaRow) {
      heroMac.classList.remove("btn-primary");
      heroMac.classList.add("btn-secondary");
      heroWin.classList.remove("btn-secondary");
      heroWin.classList.add("btn-primary");
      ctaRow.insertBefore(heroWin, heroMac);
      if (cardWin) cardWin.classList.add("recommended");
    } else {
      if (cardMac) cardMac.classList.add("recommended");
    }
  }

  function formatMB(bytes) {
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function hydrateGitHubRelease() {
    fetch("https://api.github.com/repos/aksharsakhi/TokenTray/releases/latest")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel || !Array.isArray(rel.assets)) return;

        var dmg = rel.assets.find(function (a) { return a.name.endsWith(".dmg"); });
        var exe = rel.assets.find(function (a) { return a.name.endsWith("-setup.exe") || (a.name.endsWith(".exe") && !a.name.endsWith(".msi")); });
        var msi = rel.assets.find(function (a) { return a.name.endsWith(".msi"); });

        if (rel.tag_name) {
          var tagEl = document.getElementById("heroVersionTag");
          if (tagEl) tagEl.textContent = rel.tag_name;
          var pill = document.getElementById("heroVersionPill");
          if (pill && rel.html_url) pill.href = rel.html_url;
        }

        if (dmg) {
          var dmgSize = formatMB(dmg.size);
          var heroMacBtn = document.getElementById("heroMacBtn");
          var heroMacSize = document.getElementById("heroMacSize");
          var dlMacDmg = document.getElementById("dlMacDmg");
          var dlMacSize = document.getElementById("dlMacSize");
          var dlMacFile = document.getElementById("dlMacFile");
          if (heroMacBtn) heroMacBtn.href = dmg.browser_download_url;
          if (heroMacSize) heroMacSize.textContent = dmgSize;
          if (dlMacDmg) dlMacDmg.href = dmg.browser_download_url;
          if (dlMacSize) dlMacSize.textContent = dmgSize;
          if (dlMacFile) dlMacFile.textContent = dmg.name + " · macOS 11+ · Drag to Applications";
        }

        var primaryWin = exe || msi;
        if (primaryWin) {
          var heroWinBtn = document.getElementById("heroWinBtn");
          var heroWinSize = document.getElementById("heroWinSize");
          if (heroWinBtn) heroWinBtn.href = primaryWin.browser_download_url;
          if (heroWinSize) heroWinSize.textContent = formatMB(primaryWin.size);
        }

        if (exe) {
          var dlWinExe = document.getElementById("dlWinExe");
          var dlWinExeSize = document.getElementById("dlWinExeSize");
          if (dlWinExe) dlWinExe.href = exe.browser_download_url;
          if (dlWinExeSize) dlWinExeSize.textContent = formatMB(exe.size);
        }

        if (msi) {
          var dlWinMsi = document.getElementById("dlWinMsi");
          var dlWinMsiSize = document.getElementById("dlWinMsiSize");
          if (dlWinMsi) dlWinMsi.href = msi.browser_download_url;
          if (dlWinMsiSize) dlWinMsiSize.textContent = formatMB(msi.size);
        }

        var winNames = [exe && exe.name, msi && msi.name].filter(Boolean);
        var dlWinFile = document.getElementById("dlWinFile");
        if (dlWinFile && winNames.length > 0) {
          dlWinFile.textContent = winNames.join(" / ") + " · Uses native WebView2";
        }

        var sizes = [dmg && dmg.size, exe && exe.size, msi && msi.size].filter(Boolean);
        var trustEl = document.getElementById("heroTrustLine");
        if (trustEl && sizes.length > 0) {
          var minMb = formatMB(Math.min.apply(null, sizes));
          var maxMb = formatMB(Math.max.apply(null, sizes));
          trustEl.textContent =
            "No login · No passwords · " + minMb + " – " + maxMb + " native installers · Tauri v2 + Rust · MIT License";
        }
      })
      .catch(function () {});
  }

  // =========================================================================
  // 7. Native Desktop Notification Toast Preview
  // =========================================================================
  function showOsToast(title, message) {
    var host = document.getElementById("osToastHost");
    if (!host) return;

    while (host.children.length >= 2) {
      host.removeChild(host.firstChild);
    }

    var toast = document.createElement("div");
    toast.className = "os-toast";
    toast.setAttribute("role", "status");

    toast.innerHTML =
      '<img src="./icon.png" alt="" class="os-toast-icon" width="32" height="32">' +
      '<div class="os-toast-body">' +
      '  <div class="os-toast-head">' +
      '    <span class="os-toast-title">' + escapeHtml(title) + "</span>" +
      '    <span class="os-toast-time">now</span>' +
      "  </div>" +
      '  <div class="os-toast-msg">' + escapeHtml(message) + "</div>" +
      "</div>" +
      '<button type="button" class="os-toast-close tactile" aria-label="Dismiss notification">' +
      '  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      "</button>";

    host.appendChild(toast);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        toast.classList.add("visible");
      });
    });

    var dismiss = function () {
      toast.classList.remove("visible");
      window.setTimeout(function () {
        if (toast.parentNode === host) host.removeChild(toast);
      }, 220);
    };

    toast.querySelector(".os-toast-close").addEventListener("click", dismiss);
    window.setTimeout(dismiss, 5200);
  }

  // =========================================================================
  // 8. Stats, Menu Bar Sync, Dual Limits & Calendar Stage Rendering
  // =========================================================================
  function computeStats(nowMs) {
    var readyCount = 0;
    var inUseCount = 0;
    var coolingCount = 0;
    var weeklyCapCount = 0;
    var nextResetAccount = null;
    var minResetMs = Number.MAX_SAFE_INTEGER;

    for (var i = 0; i < state.accounts.length; i++) {
      var acc = state.accounts[i];
      var st = deriveAccountStatus(acc, nowMs);
      if (st === "ready") readyCount++;
      else if (st === "in_use") inUseCount++;
      else if (st === "cooling_down") coolingCount++;
      else if (st === "weekly_cap") weeklyCapCount++;

      var activeReset = getActiveResetAt(acc, nowMs);
      if (activeReset) {
        var ms = Date.parse(activeReset);
        if (ms > nowMs && ms < minResetMs) {
          minResetMs = ms;
          nextResetAccount = acc;
        }
      }
    }

    return {
      totalCount: state.accounts.length,
      readyCount: readyCount,
      inUseCount: inUseCount,
      coolingCount: coolingCount,
      weeklyCapCount: weeklyCapCount,
      availableCount: readyCount + inUseCount,
      nextResetAccount: nextResetAccount,
      nextResetMsRemaining: nextResetAccount ? Math.max(0, minResetMs - nowMs) : null
    };
  }

  function updateTrayAndSummary(stats) {
    var badge = document.getElementById("trayBadgeCount");
    if (badge) badge.textContent = String(stats.availableCount);

    var readyWord = stats.availableCount === 1 ? "account" : "accounts";
    var readyLine =
      stats.inUseCount > 0
        ? "Ready: " + stats.availableCount + " " + readyWord + " (" + stats.inUseCount + " in use)"
        : "Ready: " + stats.availableCount + " " + readyWord;

    var coolingLine =
      stats.weeklyCapCount > 0
        ? "Cooling Down: " + stats.coolingCount + " · Weekly Cap: " + stats.weeklyCapCount
        : "Cooling Down: " + stats.coolingCount;

    var nextLine =
      stats.nextResetAccount && stats.nextResetMsRemaining !== null
        ? "Next Reset: " + stats.nextResetAccount.label + " in " + formatCompactDuration(stats.nextResetMsRemaining)
        : "Next Reset: None pending";

    var trayReadyEl = document.getElementById("trayReadyLine");
    var trayCoolingEl = document.getElementById("trayCoolingLine");
    var trayNextEl = document.getElementById("trayNextLine");
    if (trayReadyEl) trayReadyEl.textContent = readyLine;
    if (trayCoolingEl) trayCoolingEl.textContent = coolingLine;
    if (trayNextEl) trayNextEl.textContent = nextLine;

    var provCounts = { Gemini: 0, Claude: 0, "ChatGPT / Codex": 0, Custom: 0 };
    for (var i = 0; i < state.accounts.length; i++) {
      var p = state.accounts[i].provider;
      provCounts[p] = (provCounts[p] || 0) + 1;
    }

    var setTxt = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt("sbCountAll", stats.totalCount);
    setTxt("sbCountReady", stats.availableCount);
    setTxt("sbCountCooling", stats.coolingCount + stats.weeklyCapCount);
    setTxt("sbCountCalendar", stats.coolingCount + stats.weeklyCapCount);
    setTxt("sbCountGemini", provCounts.Gemini);
    setTxt("sbCountClaude", provCounts.Claude);
    setTxt("sbCountCodex", provCounts["ChatGPT / Codex"]);
    setTxt("sbCountCustom", provCounts.Custom);

    var summaryBar = document.getElementById("summaryBar");
    if (summaryBar) {
      var leftParts = [];
      leftParts.push(
        '<span class="summary-metric">' +
          '<span class="status-dot" style="background-color:var(--status-ready-dot)" aria-hidden="true"></span>' +
          '<strong class="tabular">' + stats.availableCount + " Ready</strong>" +
          (stats.inUseCount > 0 ? '<span class="summary-muted tabular">(' + stats.inUseCount + " in use)</span>" : "") +
          "</span>"
      );
      leftParts.push(
        '<span class="summary-metric">' +
          '<span class="status-dot" style="background-color:var(--status-cooling-dot)" aria-hidden="true"></span>' +
          '<span class="tabular">' + stats.coolingCount + " Cooling</span>" +
          "</span>"
      );
      if (stats.weeklyCapCount > 0) {
        leftParts.push(
          '<span class="summary-metric">' +
            '<span class="status-dot" style="background-color:var(--status-weekly-dot)" aria-hidden="true"></span>' +
            '<span class="tabular">' + stats.weeklyCapCount + " Weekly Cap</span>" +
            "</span>"
        );
      }

      var rightHtml =
        stats.nextResetAccount && stats.nextResetMsRemaining !== null
          ? '<span class="summary-muted">Next: <strong style="color:var(--text-primary)">' +
            escapeHtml(stats.nextResetAccount.label) +
            '</strong> in <span class="mono" style="color:var(--status-cooling);font-weight:600">' +
            formatCompactDuration(stats.nextResetMsRemaining) +
            "</span></span>"
          : '<span class="summary-muted">All accounts ready</span>';

      summaryBar.innerHTML =
        '<div class="summary-counts">' + leftParts.join("") + "</div>" +
        "<div>" + rightHtml + "</div>";
    }
  }

  function getVisibleAccounts(nowMs) {
    var sorted = sortAccounts(state.accounts, nowMs);
    var q = state.searchQuery.trim().toLowerCase();

    return sorted.filter(function (acc) {
      if (state.providerFilter !== "All" && acc.provider !== state.providerFilter) {
        return false;
      }
      if (state.statusFilter !== "all") {
        var st = deriveAccountStatus(acc, nowMs);
        var isAvail = st === "ready" || st === "in_use";
        if (state.statusFilter === "ready" && !isAvail) return false;
        if (state.statusFilter === "cooling" && isAvail) return false;
      }
      if (!q) return true;
      return (
        acc.label.toLowerCase().includes(q) ||
        acc.provider.toLowerCase().includes(q) ||
        acc.planTier.toLowerCase().includes(q) ||
        acc.profileHint.toLowerCase().includes(q) ||
        acc.creditsNote.toLowerCase().includes(q)
      );
    });
  }

  function renderPopoverHtml(account, placement) {
    var isSessionEnabled = account.sessionWindow.enabled;
    var mins = account.sessionWindow.durationMinutes;
    var durLabel = mins % 60 === 0 ? mins / 60 + "h" : Math.floor(mins / 60) + "h " + (mins % 60) + "m";
    var defaultText = isSessionEnabled ? "Start " + durLabel + " cooldown" : "Start 7d weekly cooldown";
    var parsed = parseFlexibleResetInput(state.popoverDraft, Date.now());
    var previewHtml;

    if (!state.popoverDraft.trim()) {
      previewHtml = '<span style="color:var(--text-tertiary)">Try “4:30 PM”, “18:45”, or “2h 15m”</span>';
    } else if (parsed) {
      previewHtml =
        '<span style="color:var(--status-cooling)">' +
        escapeHtml(formatResetClockTime(parsed.date.toISOString(), Date.now())) +
        " · in " +
        escapeHtml(formatCompactDuration(parsed.date.getTime() - Date.now())) +
        "</span>";
    } else {
      previewHtml = '<span style="color:var(--status-weekly)">Enter a time (4:30 PM) or duration (2h 15m)</span>';
    }

    return (
      '<div class="limit-popover place-' + placement + '" role="dialog" aria-label="Mark limit hit for ' + escapeHtml(account.label) + '" data-popover-root="' + escapeHtml(account.id) + '">' +
      '  <div class="popover-head">' +
      '    <span class="popover-title">Mark Limit Hit</span>' +
      '    <button type="button" class="popover-close tactile" data-action="close-popover" aria-label="Close popover">' +
      '      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      "    </button>" +
      "  </div>" +
      '  <button type="button" class="popover-default-btn tactile" data-action="default-hit" data-id="' + escapeHtml(account.id) + '">' +
      "    <span>" + escapeHtml(defaultText) + "</span>" +
      '    <span class="popover-default-tag">1-click</span>' +
      "  </button>" +
      '  <form class="popover-form" data-popover-form="' + escapeHtml(account.id) + '">' +
      '    <label class="popover-form-label" for="popInput-' + escapeHtml(account.id) + '">Exact Reset Time / Duration</label>' +
      '    <div class="popover-input-row">' +
      '      <input id="popInput-' + escapeHtml(account.id) + '" class="popover-input" type="text" value="' + escapeHtml(state.popoverDraft) + '" placeholder="e.g. 4:30 PM or 2h 15m" autocomplete="off" />' +
      '      <button type="submit" class="popover-set-btn tactile"' + (parsed ? "" : " disabled") + ">Set</button>" +
      "    </div>" +
      '    <div class="popover-preview-hint" data-popover-hint="' + escapeHtml(account.id) + '">' + previewHtml + "</div>" +
      "  </form>" +
      '  <button type="button" class="popover-weekly-btn tactile" data-action="weekly-hit" data-id="' + escapeHtml(account.id) + '">' +
      "    Weekly Limit Hit (+7d)" +
      "  </button>" +
      "</div>"
    );
  }

  function renderAccountRowHtml(account, nowMs, placement) {
    var status = deriveAccountStatus(account, nowMs);
    var meta = STATUS_META[status];
    var isCopied = state.copiedId === account.id;
    var isPopOpen = state.openPopoverId === account.id;

    var metaBits = ['<span class="meta-tier">' + escapeHtml(account.planTier) + "</span>"];
    if (account.profileHint) {
      metaBits.push('<span aria-hidden="true">·</span><span class="meta-profile">' + escapeHtml(account.profileHint) + "</span>");
    }
    if (account.creditsNote) {
      metaBits.push('<span aria-hidden="true">·</span><span class="meta-note">' + escapeHtml(account.creditsNote) + "</span>");
    }

    var sessionActive = account.sessionWindow.enabled && account.sessionWindow.resetAt && Date.parse(account.sessionWindow.resetAt) > nowMs;
    var weeklyActive = account.weeklyWindow.enabled && account.weeklyWindow.resetAt && Date.parse(account.weeklyWindow.resetAt) > nowMs;
    var hasAnyCooldown = sessionActive || weeklyActive;

    var dualChips = [];
    if (account.sessionWindow.enabled) {
      var sHrs = Math.round((account.sessionWindow.durationMinutes / 60) * 10) / 10;
      if (sessionActive) {
        var sRem = Math.max(0, Date.parse(account.sessionWindow.resetAt) - nowMs);
        var sPct = computeProgressPercent(account.sessionWindow.startedAt, account.sessionWindow.resetAt, account.sessionWindow.durationMinutes, nowMs);
        dualChips.push(
          '<div class="limit-chip" style="background:var(--status-cooling-bg)">' +
          '  <div class="limit-chip-top"><span class="limit-chip-label">' + sHrs + 'h Limit</span><span class="limit-chip-val" data-countdown-id="' + escapeHtml(account.id) + '" style="color:var(--status-cooling)">' + formatCountdown(sRem) + "</span></div>" +
          '  <div class="limit-chip-clock" data-clock-id="' + escapeHtml(account.id) + '">' + escapeHtml(formatResetClockTime(account.sessionWindow.resetAt, nowMs)) + "</div>" +
          '  <div class="progress-track"><div class="progress-fill" data-progress-id="' + escapeHtml(account.id) + '" style="transform:scaleX(' + (sPct / 100).toFixed(4) + ');background-color:var(--status-cooling-dot)"></div></div>' +
          "</div>"
        );
      } else {
        dualChips.push(
          '<div class="limit-chip">' +
          '  <div class="limit-chip-top"><span class="limit-chip-label">' + sHrs + 'h Limit</span><span class="limit-chip-val" style="color:var(--status-ready)">Ready</span></div>' +
          "</div>"
        );
      }
    }

    if (account.weeklyWindow.enabled) {
      var wDays = account.weeklyWindow.durationDays || 7;
      if (weeklyActive) {
        var wRem = Math.max(0, Date.parse(account.weeklyWindow.resetAt) - nowMs);
        var wPct = computeProgressPercent(account.weeklyWindow.startedAt, account.weeklyWindow.resetAt, wDays * 24 * 60, nowMs);
        dualChips.push(
          '<div class="limit-chip" style="background:var(--status-weekly-bg)">' +
          '  <div class="limit-chip-top"><span class="limit-chip-label">' + wDays + 'd Weekly</span><span class="limit-chip-val" data-weekly-countdown-id="' + escapeHtml(account.id) + '" style="color:var(--status-weekly)">' + formatCompactDuration(wRem) + "</span></div>" +
          '  <div class="limit-chip-clock" data-weekly-clock-id="' + escapeHtml(account.id) + '">' + escapeHtml(formatResetClockTime(account.weeklyWindow.resetAt, nowMs)) + "</div>" +
          '  <div class="progress-track"><div class="progress-fill" data-weekly-progress-id="' + escapeHtml(account.id) + '" style="transform:scaleX(' + (wPct / 100).toFixed(4) + ');background-color:var(--status-weekly-dot)"></div></div>' +
          "</div>"
        );
      } else {
        dualChips.push(
          '<div class="limit-chip">' +
          '  <div class="limit-chip-top"><span class="limit-chip-label">' + wDays + 'd Weekly</span><span class="limit-chip-val" style="color:var(--status-ready)">Ready</span></div>' +
          "</div>"
        );
      }
    }

    var rightHtml = '<div class="row-actions">';
    rightHtml += '<div class="dual-limits">' + dualChips.join("") + "</div>";
    if (hasAnyCooldown) {
      rightHtml +=
        '  <button type="button" class="mini-btn borderless tactile" data-action="reset-now" data-id="' + escapeHtml(account.id) + '">' +
        '    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>' +
        "    <span>Reset</span>" +
        "  </button>";
    } else {
      var useCls = status === "in_use" ? "mini-btn in-use-active tactile" : "mini-btn borderless tactile";
      rightHtml +=
        '  <button type="button" class="' + useCls + '" data-action="toggle-use" data-id="' + escapeHtml(account.id) + '" aria-pressed="' + (status === "in_use") + '">' +
        (status === "in_use" ? "In Use" : "Use") +
        "  </button>";
    }
    var limitCls = isPopOpen ? "mini-btn limit-active tactile" : "mini-btn tactile";
    rightHtml +=
      '  <button type="button" class="' + limitCls + '" data-action="toggle-popover" data-id="' + escapeHtml(account.id) + '" aria-expanded="' + isPopOpen + '">' +
      "    Limit Hit" +
      "  </button>" +
      (isPopOpen ? renderPopoverHtml(account, placement) : "") +
      "</div>";

    var copyBadgeHtml = isCopied
      ? '<span class="copy-copied-badge">' +
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' +
        "Copied</span>"
      : '<svg class="copy-hint-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

    return (
      '<div class="account-row" role="listitem" aria-label="' + escapeHtml(account.label) + " (" + escapeHtml(account.provider + " " + account.planTier) + ')">' +
      '  <div class="row-left">' +
      '    <div class="icon-well">' +
      providerSvg(account.provider, 20) +
      '      <span class="well-dot" style="background-color:' + meta.dot + '" title="' + meta.label + '" aria-hidden="true"></span>' +
      "    </div>" +
      '    <div class="row-info">' +
      '      <div class="row-title-line">' +
      '        <button type="button" class="copy-label-btn tactile" data-action="copy-label" data-id="' + escapeHtml(account.id) + '" title="Click to copy account label">' +
      '          <span class="copy-label-text">' + escapeHtml(account.label) + "</span>" +
      copyBadgeHtml +
      "        </button>" +
      '        <span class="status-pill" style="background-color:' + meta.bg + ";color:" + meta.color + '">' + meta.label + "</span>" +
      "      </div>" +
      '      <div class="row-meta-line">' + metaBits.join("") + "</div>" +
      "    </div>" +
      "  </div>" +
      rightHtml +
      "</div>"
    );
  }

  function collectResetEvents(nowMs) {
    var events = [];
    for (var i = 0; i < state.accounts.length; i++) {
      var acc = state.accounts[i];
      if (acc.sessionWindow.enabled && acc.sessionWindow.resetAt && Date.parse(acc.sessionWindow.resetAt) > nowMs) {
        var sd = new Date(acc.sessionWindow.resetAt);
        events.push({ account: acc, kind: "session", ms: sd.getTime(), iso: acc.sessionWindow.resetAt, dateKey: toDateKey(sd) });
      }
      if (acc.weeklyWindow.enabled && acc.weeklyWindow.resetAt && Date.parse(acc.weeklyWindow.resetAt) > nowMs) {
        var wd = new Date(acc.weeklyWindow.resetAt);
        events.push({ account: acc, kind: "weekly", ms: wd.getTime(), iso: acc.weeklyWindow.resetAt, dateKey: toDateKey(wd) });
      }
    }
    events.sort(function (a, b) { return a.ms - b.ms; });
    return events;
  }

  function renderCalendarViewHtml(nowMs) {
    var todayKey = toDateKey(new Date(nowMs));
    var year = state.calYear;
    var month = state.calMonth;
    var events = collectResetEvents(nowMs);

    var first = new Date(year, month, 1);
    var startOffset = first.getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var cells = [];
    for (var p = startOffset - 1; p >= 0; p--) {
      var prevD = new Date(year, month, -p);
      cells.push({ d: prevD, inMonth: false, key: toDateKey(prevD) });
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var curD = new Date(year, month, day);
      cells.push({ d: curD, inMonth: true, key: toDateKey(curD) });
    }
    while (cells.length % 7 !== 0) {
      var nDay = cells.length - startOffset - daysInMonth + 1;
      var nxtD = new Date(year, month + 1, nDay);
      cells.push({ d: nxtD, inMonth: false, key: toDateKey(nxtD) });
    }

    var monthTitle = first.toLocaleDateString([], { month: "long", year: "numeric" });
    var cellsHtml = cells.map(function (c) {
      var dayEvs = events.filter(function (ev) { return ev.dateKey === c.key; });
      var isToday = c.key === todayKey;
      var isSel = c.key === state.calDateKey;
      var pills = dayEvs.slice(0, 2).map(function (ev) {
        var bg = ev.kind === "weekly" ? "var(--status-weekly-bg)" : "var(--status-cooling-bg)";
        var col = ev.kind === "weekly" ? "var(--status-weekly)" : "var(--status-cooling)";
        return '<div class="cal-pill" style="background:' + bg + ";color:" + col + '">' + escapeHtml(ev.account.label) + "</div>";
      }).join("");
      return (
        '<button type="button" class="cal-cell' + (c.inMonth ? "" : " muted") + (isSel ? " selected" : "") + '" data-action="cal-day" data-day="' + c.key + '">' +
        '  <span class="cal-day-num' + (isToday ? " today" : "") + '">' + c.d.getDate() + "</span>" +
        pills +
        "</button>"
      );
    }).join("");

    var selEvs = events.filter(function (ev) { return ev.dateKey === state.calDateKey; });
    var agendaHtml = selEvs.length === 0
      ? '<div style="padding:14px;font-size:12px;color:var(--text-tertiary);text-align:center">No resets scheduled on ' + escapeHtml(state.calDateKey) + ". Select a highlighted day or trigger Limit Hit.</div>"
      : selEvs.map(function (ev) {
          var col = ev.kind === "weekly" ? "var(--status-weekly)" : "var(--status-cooling)";
          return (
            '<div class="account-row" style="padding:9px 14px">' +
            '  <div class="row-left">' +
            providerSvg(ev.account.provider, 16) +
            '    <div><strong style="font-size:12.5px">' + escapeHtml(ev.account.label) + '</strong><div style="font-size:11px;color:var(--text-tertiary)">' + (ev.kind === "weekly" ? "Weekly Cap Reset" : "5h Session Reset") + " · " + escapeHtml(ev.account.profileHint || ev.account.planTier) + "</div></div>" +
            "  </div>" +
            '  <div class="mono" style="font-size:11.5px;font-weight:600;color:' + col + '">' + escapeHtml(formatResetClockTime(ev.iso, nowMs)) + "</div>" +
            "</div>"
          );
        }).join("");

    return (
      '<div class="cal-wrap">' +
      '  <div class="cal-head">' +
      '    <div><span>' + escapeHtml(monthTitle) + '</span> <span style="font-size:11.5px;color:var(--text-tertiary);font-weight:500;margin-left:6px">' + events.length + " scheduled</span></div>" +
      '    <div class="cal-nav">' +
      '      <button type="button" class="mini-btn tactile" data-action="cal-prev" aria-label="Previous month">‹</button>' +
      '      <button type="button" class="mini-btn tactile" data-action="cal-today">Today</button>' +
      '      <button type="button" class="mini-btn tactile" data-action="cal-next" aria-label="Next month">›</button>' +
      "    </div>" +
      "  </div>" +
      '  <div class="cal-grid">' +
      '    <div class="cal-weekdays"><div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div></div>' +
      '    <div class="cal-days">' + cellsHtml + "</div>" +
      "  </div>" +
      '  <div class="group-block"><div class="group-header"><span>Schedule · ' + escapeHtml(state.calDateKey) + '</span><span>' + selEvs.length + '</span></div><div class="inset-list">' + agendaHtml + "</div></div>" +
      "</div>"
    );
  }

  function renderBentoCalendarPreview(nowMs) {
    var weekEl = document.getElementById("miniCalWeek");
    var agendaEl = document.getElementById("miniCalAgenda");
    if (!weekEl || !agendaEl) return;

    var events = collectResetEvents(nowMs);
    var base = new Date(nowMs);
    var daysHtml = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(base);
      d.setDate(base.getDate() + i);
      var key = toDateKey(d);
      var dayEvs = events.filter(function (ev) { return ev.dateKey === key; });
      var dow = d.toLocaleDateString([], { weekday: "short" });
      var dots = dayEvs.slice(0, 3).map(function (ev) {
        var col = ev.kind === "weekly" ? "var(--status-weekly-dot)" : "var(--status-cooling-dot)";
        return '<span class="mini-cal-dot" style="background-color:' + col + '"></span>';
      }).join("");
      daysHtml.push(
        '<div class="mini-cal-day' + (i === 0 ? " is-highlight" : "") + '">' +
        '  <span class="mini-cal-dow">' + escapeHtml(dow) + "</span>" +
        '  <span class="mini-cal-num tabular">' + d.getDate() + "</span>" +
        '  <div class="mini-cal-dots">' + dots + "</div>" +
        "</div>"
      );
    }
    weekEl.innerHTML = daysHtml.join("");

    var upcoming = events.slice(0, 2);
    if (upcoming.length === 0) {
      agendaEl.innerHTML = '<div class="mini-agenda-item"><span style="color:var(--text-tertiary)">No active cooldowns scheduled.</span></div>';
    } else {
      agendaEl.innerHTML = upcoming.map(function (ev) {
        var col = ev.kind === "weekly" ? "var(--status-weekly)" : "var(--status-cooling)";
        var tag = ev.kind === "weekly" ? "7d Weekly" : "5h Session";
        return (
          '<div class="mini-agenda-item">' +
          '  <span style="display:inline-flex;align-items:center;gap:7px;min-width:0">' +
          providerSvg(ev.account.provider, 14) +
          '    <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + escapeHtml(ev.account.label) + "</strong>" +
          '    <span style="color:var(--text-tertiary)">· ' + tag + "</span>" +
          "  </span>" +
          '  <span class="mono" style="font-weight:600;color:' + col + ';white-space:nowrap">' + escapeHtml(formatResetClockTime(ev.iso, nowMs)) + "</span>" +
          "</div>"
        );
      }).join("");
    }
  }

  function renderBentoDualDemo(nowMs) {
    var sessionAcc = state.accounts.find(function (a) {
      return a.sessionWindow.enabled && a.sessionWindow.resetAt && Date.parse(a.sessionWindow.resetAt) > nowMs;
    });
    var weeklyAcc = state.accounts.find(function (a) {
      return a.weeklyWindow.enabled && a.weeklyWindow.resetAt && Date.parse(a.weeklyWindow.resetAt) > nowMs;
    });

    var sValEl = document.getElementById("dualDemoSessionVal");
    var sBarEl = document.getElementById("dualDemoSessionBar");
    var wValEl = document.getElementById("dualDemoWeeklyVal");
    var wBarEl = document.getElementById("dualDemoWeeklyBar");

    if (sValEl && sBarEl) {
      if (sessionAcc) {
        var sRem = Math.max(0, Date.parse(sessionAcc.sessionWindow.resetAt) - nowMs);
        var sPct = computeProgressPercent(sessionAcc.sessionWindow.startedAt, sessionAcc.sessionWindow.resetAt, sessionAcc.sessionWindow.durationMinutes, nowMs);
        sValEl.textContent = formatCountdown(sRem);
        sBarEl.style.transform = "scaleX(" + (sPct / 100).toFixed(4) + ")";
      } else {
        sValEl.textContent = "Ready";
        sBarEl.style.transform = "scaleX(1)";
      }
    }

    if (wValEl && wBarEl) {
      if (weeklyAcc) {
        var wRem = Math.max(0, Date.parse(weeklyAcc.weeklyWindow.resetAt) - nowMs);
        var wPct = computeProgressPercent(weeklyAcc.weeklyWindow.startedAt, weeklyAcc.weeklyWindow.resetAt, (weeklyAcc.weeklyWindow.durationDays || 7) * 24 * 60, nowMs);
        wValEl.textContent = formatCompactDuration(wRem);
        wBarEl.style.transform = "scaleX(" + (wPct / 100).toFixed(4) + ")";
      } else {
        wValEl.textContent = "Ready";
        wBarEl.style.transform = "scaleX(1)";
      }
    }
  }

  function renderStageFull() {
    var nowMs = Date.now();
    var stats = computeStats(nowMs);
    updateTrayAndSummary(stats);
    syncStageAura();

    var titleEl = document.getElementById("toolbarTitle");
    if (titleEl) {
      if (state.statusFilter === "calendar") titleEl.textContent = "Reset Calendar";
      else if (state.statusFilter === "ready") titleEl.textContent = "Ready Now";
      else if (state.statusFilter === "cooling") titleEl.textContent = "Cooling Down";
      else if (state.providerFilter === "All") titleEl.textContent = "All Accounts";
      else titleEl.textContent = state.providerFilter;
    }

    var container = document.getElementById("accountGroups");
    if (!container) return;

    renderBentoCalendarPreview(nowMs);
    renderBentoDualDemo(nowMs);

    if (state.statusFilter === "calendar") {
      container.innerHTML = renderCalendarViewHtml(nowMs);
      renderJsonInspector();
      return;
    }

    var visible = getVisibleAccounts(nowMs);
    var avail = [];
    var cool = [];
    for (var i = 0; i < visible.length; i++) {
      var st = deriveAccountStatus(visible[i], nowMs);
      if (st === "in_use" || st === "ready") avail.push(visible[i]);
      else cool.push(visible[i]);
    }

    if (visible.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
        '  <p style="margin:0 0 12px">No accounts match your current filter.</p>' +
        '  <button type="button" class="mini-btn tactile" data-action="clear-filters">Show All Accounts</button>' +
        "</div>";
      renderJsonInspector();
      return;
    }

    var html = "";
    if (avail.length > 0) {
      html +=
        '<div class="group-block" aria-label="Available accounts">' +
        '  <div class="group-header"><span>Available</span><span class="tabular">' + avail.length + "</span></div>" +
        '  <div class="inset-list" role="list">' +
        avail
          .map(function (acc, idx) {
            var placement = idx < 2 && avail.length > 2 ? "bottom" : "top";
            return renderAccountRowHtml(acc, nowMs, placement);
          })
          .join("") +
        "  </div>" +
        "</div>";
    }

    if (cool.length > 0) {
      html +=
        '<div class="group-block" aria-label="Cooling down accounts">' +
        '  <div class="group-header"><span>Cooldown</span><span class="tabular">' + cool.length + "</span></div>" +
        '  <div class="inset-list" role="list">' +
        cool
          .map(function (acc) {
            return renderAccountRowHtml(acc, nowMs, "top");
          })
          .join("") +
        "  </div>" +
        "</div>";
    }

    container.innerHTML = html;

    if (state.openPopoverId) {
      var popInput = document.getElementById("popInput-" + state.openPopoverId);
      if (popInput) {
        popInput.focus();
        var len = popInput.value.length;
        popInput.setSelectionRange(len, len);
      }
    }

    renderJsonInspector();
  }

  function tickStageInPlace() {
    var nowMs = Date.now();
    var expiredNotifications = [];
    var statusChanged = false;

    for (var i = 0; i < state.accounts.length; i++) {
      var acc = state.accounts[i];
      if (acc.sessionWindow.enabled && acc.sessionWindow.resetAt && Date.parse(acc.sessionWindow.resetAt) <= nowMs) {
        acc.sessionWindow.startedAt = null;
        acc.sessionWindow.resetAt = null;
        statusChanged = true;
        if (acc.notifyOnReset) {
          expiredNotifications.push({
            title: acc.label + " is Ready",
            body: acc.provider + " (" + acc.planTier + ") cooldown finished." + (acc.profileHint ? " Switch to " + acc.profileHint + "." : "")
          });
        }
      }
      if (acc.weeklyWindow.enabled && acc.weeklyWindow.resetAt && Date.parse(acc.weeklyWindow.resetAt) <= nowMs) {
        acc.weeklyWindow.startedAt = null;
        acc.weeklyWindow.resetAt = null;
        statusChanged = true;
        if (acc.notifyOnReset) {
          expiredNotifications.push({
            title: acc.label + " Weekly Cap Reset",
            body: acc.provider + " (" + acc.planTier + ") is Ready again." + (acc.profileHint ? " Switch to " + acc.profileHint + "." : "")
          });
        }
      }
    }

    for (var j = 0; j < expiredNotifications.length; j++) {
      showOsToast(expiredNotifications[j].title, expiredNotifications[j].body);
    }

    if (statusChanged) {
      renderStageFull();
    } else {
      var stats = computeStats(nowMs);
      updateTrayAndSummary(stats);

      for (var k = 0; k < state.accounts.length; k++) {
        var item = state.accounts[k];
        if (item.sessionWindow.enabled && item.sessionWindow.resetAt && Date.parse(item.sessionWindow.resetAt) > nowMs) {
          var sRem = Math.max(0, Date.parse(item.sessionWindow.resetAt) - nowMs);
          var sPct = computeProgressPercent(item.sessionWindow.startedAt, item.sessionWindow.resetAt, item.sessionWindow.durationMinutes, nowMs);
          var cdEl = document.querySelector('[data-countdown-id="' + item.id + '"]');
          if (cdEl) cdEl.textContent = formatCountdown(sRem);
          var clEl = document.querySelector('[data-clock-id="' + item.id + '"]');
          if (clEl) clEl.textContent = formatResetClockTime(item.sessionWindow.resetAt, nowMs);
          var prEl = document.querySelector('[data-progress-id="' + item.id + '"]');
          if (prEl) prEl.style.transform = "scaleX(" + (sPct / 100).toFixed(4) + ")";
        }

        if (item.weeklyWindow.enabled && item.weeklyWindow.resetAt && Date.parse(item.weeklyWindow.resetAt) > nowMs) {
          var wRem = Math.max(0, Date.parse(item.weeklyWindow.resetAt) - nowMs);
          var wPct = computeProgressPercent(item.weeklyWindow.startedAt, item.weeklyWindow.resetAt, (item.weeklyWindow.durationDays || 7) * 24 * 60, nowMs);
          var wCdEl = document.querySelector('[data-weekly-countdown-id="' + item.id + '"]');
          if (wCdEl) wCdEl.textContent = formatCompactDuration(wRem);
          var wClEl = document.querySelector('[data-weekly-clock-id="' + item.id + '"]');
          if (wClEl) wClEl.textContent = formatResetClockTime(item.weeklyWindow.resetAt, nowMs);
          var wPrEl = document.querySelector('[data-weekly-progress-id="' + item.id + '"]');
          if (wPrEl) wPrEl.style.transform = "scaleX(" + (wPct / 100).toFixed(4) + ")";
        }
      }

      renderBentoDualDemo(nowMs);
    }

    updatePlaygroundLiveTick(nowMs);
  }

  // =========================================================================
  // 9. Natural-Time Playground
  // =========================================================================
  function evaluatePlayground(expr) {
    state.pgExpr = expr;
    var nowMs = Date.now();
    var parsed = parseFlexibleResetInput(expr, nowMs);

    var chips = document.querySelectorAll("#pgChips .sample-chip");
    chips.forEach(function (ch) {
      ch.classList.toggle("active", ch.getAttribute("data-expr") === expr.trim());
    });

    var badge = document.getElementById("pgModeBadge");
    var isoEl = document.getElementById("pgIsoPreview");
    var cdEl = document.getElementById("pgCountdown");
    var summaryEl = document.getElementById("pgSummaryText");
    var clockEl = document.getElementById("pgClockVal");
    var compactEl = document.getElementById("pgCompactVal");
    var applyBtn = document.getElementById("pgApplyBtn");

    if (!parsed) {
      state.pgTargetIso = null;
      if (badge) {
        badge.textContent = expr.trim() ? "Unrecognized format" : "Waiting for input";
        badge.classList.add("invalid");
      }
      if (isoEl) isoEl.textContent = "";
      if (cdEl) cdEl.textContent = "--:--:--";
      if (summaryEl) summaryEl.textContent = 'Try clock times ("4:30 PM", "18:45") or durations ("2h 15m", "45m", "1d 4h").';
      if (clockEl) clockEl.textContent = "—";
      if (compactEl) compactEl.textContent = "—";
      if (applyBtn) applyBtn.disabled = true;
      return;
    }

    state.pgTargetIso = parsed.date.toISOString();
    state.pgKind = parsed.kind;

    if (badge) {
      badge.textContent = parsed.kind === "clock" ? "Local Clock Time" : "Relative Duration";
      badge.classList.remove("invalid");
    }
    if (isoEl) isoEl.textContent = state.pgTargetIso.slice(0, 19) + "Z";
    if (applyBtn) applyBtn.disabled = false;
    if (summaryEl) {
      summaryEl.textContent =
        parsed.kind === "clock"
          ? "Resolves to the next occurrence of that clock time (today or tomorrow)."
          : "Offsets cleanly from the current local clock and starts a live countdown.";
    }
    updatePlaygroundLiveTick(nowMs);
  }

  function updatePlaygroundLiveTick(nowMs) {
    if (!state.pgTargetIso) return;
    var targetMs = Date.parse(state.pgTargetIso);
    var rem = Math.max(0, targetMs - nowMs);
    var cdEl = document.getElementById("pgCountdown");
    var clockEl = document.getElementById("pgClockVal");
    var compactEl = document.getElementById("pgCompactVal");
    if (cdEl) cdEl.textContent = formatCountdown(rem);
    if (clockEl) clockEl.textContent = formatResetClockTime(state.pgTargetIso, nowMs);
    if (compactEl) compactEl.textContent = formatCompactDuration(rem);
  }

  // =========================================================================
  // 10. Provider & Plan Preset Matrix (with Dynamic Provider Aura)
  // =========================================================================
  function renderPresetMatrix() {
    var presetsTile = document.getElementById("presets");
    if (presetsTile) {
      presetsTile.setAttribute("data-provider-aura", state.activePresetProvider);
    }

    var tabs = document.querySelectorAll("#presetTabs .provider-tab");
    tabs.forEach(function (tab) {
      var p = tab.getAttribute("data-preset-provider");
      var active = p === state.activePresetProvider;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    var grid = document.getElementById("presetGrid");
    if (!grid) return;
    var presets = getPresetsForProvider(state.activePresetProvider);

    grid.innerHTML = presets
      .map(function (preset) {
        var badgeClass = "preset-badge";
        var badgeText = "5h Session";
        if (!preset.sessionEnabled && preset.weeklyEnabled) {
          badgeClass += " weekly-only";
          badgeText = "Weekly Cap Only";
        } else if (preset.provider === "Custom") {
          badgeClass += " custom-badge";
          badgeText = "Configurable";
        } else if (preset.sessionDurationMinutes === 1440) {
          badgeText = "24h Window";
        } else if (preset.sessionDurationMinutes === 180) {
          badgeText = "3h Session";
        }

        var sessionVal = preset.sessionEnabled
          ? preset.provider === "Custom"
            ? "Custom (default 5h)"
            : preset.sessionDurationMinutes / 60 + " hours (" + preset.sessionDurationMinutes + " min)"
          : "Disabled";

        var weeklyVal = preset.weeklyEnabled ? "Active (+7d cap)" : "Optional (+7d trigger)";

        return (
          '<article class="preset-card">' +
          "  <div>" +
          '    <div class="preset-top">' +
          '      <div style="display:flex;align-items:center;gap:8px">' +
          providerSvg(preset.provider, 18) +
          '        <span class="preset-tier">' + escapeHtml(preset.planTier) + "</span>" +
          "      </div>" +
          '      <span class="' + badgeClass + '">' + badgeText + "</span>" +
          "    </div>" +
          '    <p class="preset-desc" style="margin-top:10px">' + escapeHtml(preset.description) + "</p>" +
          "  </div>" +
          '  <div class="preset-specs">' +
          '    <div class="preset-spec-row"><span>Session Window</span><span>' + escapeHtml(sessionVal) + "</span></div>" +
          '    <div class="preset-spec-row"><span>Weekly Cap</span><span>' + escapeHtml(weeklyVal) + "</span></div>" +
          '    <div class="preset-spec-row"><span>Reset Alert</span><span>Native OS Notification</span></div>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
  }

  // =========================================================================
  // 11. Live tokentray-data.json Inspector (mirrors src/types/account.ts)
  // =========================================================================
  function getJsonPayloadObject() {
    var isDark = document.documentElement.classList.contains("dark");
    return {
      version: 1,
      settings: {
        theme: isDark ? "dark" : "light",
        finish: state.finish,
        notificationsEnabled: true,
        launchAtStartup: false
      },
      accounts: state.accounts
    };
  }

  function highlightJson(jsonText) {
    var escaped = escapeHtml(jsonText);
    return escaped.replace(
      /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*?&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      function (match) {
        var cls = "syn-num";
        if (/^&quot;/.test(match)) {
          cls = /:$/.test(match) ? "syn-key" : "syn-str";
        } else if (/true|false/.test(match)) {
          cls = "syn-bool";
        } else if (/null/.test(match)) {
          cls = "syn-null";
        }
        return '<span class="' + cls + '">' + match + "</span>";
      }
    );
  }

  function renderJsonInspector() {
    var pre = document.getElementById("jsonOutput");
    if (!pre) return;
    var formatted = JSON.stringify(getJsonPayloadObject(), null, 2);
    pre.innerHTML = highlightJson(formatted);
  }

  // =========================================================================
  // 12. Filter Synchronization & Add Account Modal
  // =========================================================================
  function syncFilterSelection() {
    document.querySelectorAll("#macSidebar .sb-item").forEach(function (el) {
      var view = el.getAttribute("data-view");
      var prov = el.getAttribute("data-provider");
      var active = false;
      if (view) {
        active = state.providerFilter === "All" && state.statusFilter === view;
      } else if (prov) {
        active = state.providerFilter === prov && state.statusFilter === "all";
      }
      el.classList.toggle("active", active);
      el.setAttribute("aria-selected", String(active));
    });

    document.querySelectorAll("#mobileFilterBar .mobile-filter-chip").forEach(function (el) {
      var view = el.getAttribute("data-view");
      var prov = el.getAttribute("data-provider");
      var active = false;
      if (view) active = state.providerFilter === "All" && state.statusFilter === view;
      else if (prov) active = state.providerFilter === prov && state.statusFilter === "all";
      el.classList.toggle("active", active);
    });
  }

  function renderModalTiers() {
    var container = document.getElementById("modalTierPills");
    if (!container) return;
    var presets = getPresetsForProvider(state.modalProvider);
    if (!presets.some(function (p) { return p.planTier === state.modalPlanTier; })) {
      state.modalPlanTier = presets[0].planTier;
    }

    container.innerHTML = presets
      .map(function (p) {
        var active = p.planTier === state.modalPlanTier;
        return (
          '<button type="button" class="tier-pill tactile' + (active ? " active" : "") + '" data-tier="' + escapeHtml(p.planTier) + '">' +
          escapeHtml(p.planTier) +
          "</button>"
        );
      })
      .join("");
  }

  function openAddAccountModal() {
    var backdrop = document.getElementById("addAccountModal");
    if (!backdrop) return;
    backdrop.hidden = false;
    renderModalTiers();
    var labelInput = document.getElementById("modalLabelInput");
    if (labelInput) {
      labelInput.value = "";
      window.setTimeout(function () { labelInput.focus(); }, 20);
    }
    var profInput = document.getElementById("modalProfileInput");
    if (profInput) profInput.value = "";
  }

  function closeAddAccountModal() {
    var backdrop = document.getElementById("addAccountModal");
    if (backdrop) backdrop.hidden = true;
  }

  function setTrayOpen(open) {
    state.trayOpen = open;
    var dd = document.getElementById("trayDropdown");
    var trigger = document.getElementById("trayTrigger");
    if (dd) dd.classList.toggle("open", open);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
  }

  function updateMenubarClock() {
    var el = document.getElementById("menubarClock");
    if (!el) return;
    var now = new Date();
    var day = now.toLocaleDateString([], { weekday: "short" });
    var time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    el.textContent = day + " " + time;
  }

  function copyTextWithFeedback(text, buttonEl, doneText) {
    var applySuccess = function () {
      if (!buttonEl) return;
      var orig = buttonEl.textContent;
      buttonEl.textContent = doneText || "Copied";
      window.setTimeout(function () {
        buttonEl.textContent = orig;
      }, 1400);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(applySuccess).catch(applySuccess);
    } else {
      applySuccess();
    }
  }

  // =========================================================================
  // 13. Event Wiring
  // =========================================================================
  function init() {
    document.querySelectorAll("[data-provider-icon]").forEach(function (slot) {
      var provider = slot.getAttribute("data-provider-icon");
      slot.innerHTML = providerSvg(provider, 15);
    });

    applyFinish(state.finish);
    applyOsAwareness();
    hydrateGitHubRelease();
    setupScrollReactiveAtmosphere();
    updateMenubarClock();
    window.setInterval(updateMenubarClock, 15000);

    // Finish switcher in Hero
    document.getElementById("heroFinishSwitcher").addEventListener("click", function (e) {
      var dot = e.target.closest("[data-finish]");
      if (!dot) return;
      applyFinish(dot.getAttribute("data-finish"));
    });

    // Theme toggles
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
    document.getElementById("stageThemeBtn").addEventListener("click", toggleTheme);

    // Desktop Stage hover tracking for scoped Cmd+F shortcut
    var desktopStage = document.getElementById("desktopStage");
    desktopStage.addEventListener("mouseenter", function () { state.isHoveringStage = true; });
    desktopStage.addEventListener("mouseleave", function () { state.isHoveringStage = false; });

    // Context-Reactive Provider Hover Glow on Stage Sidebar
    var sidebarEl = document.getElementById("macSidebar");
    sidebarEl.addEventListener("mouseover", function (e) {
      var item = e.target.closest("[data-provider]");
      var nextHover = item ? item.getAttribute("data-provider") : null;
      if (state.hoverProvider !== nextHover) {
        state.hoverProvider = nextHover;
        syncStageAura();
      }
    });
    sidebarEl.addEventListener("mouseleave", function () {
      if (state.hoverProvider !== null) {
        state.hoverProvider = null;
        syncStageAura();
      }
    });

    // Tray Menu Bar trigger & dropdown
    document.getElementById("trayTrigger").addEventListener("click", function (e) {
      e.stopPropagation();
      setTrayOpen(!state.trayOpen);
    });

    document.getElementById("trayOpenBtn").addEventListener("click", function () {
      setTrayOpen(false);
      state.providerFilter = "All";
      state.statusFilter = "all";
      syncFilterSelection();
      renderStageFull();
      document.getElementById("macWindow").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    document.getElementById("trayAddBtn").addEventListener("click", function () {
      setTrayOpen(false);
      openAddAccountModal();
    });

    document.getElementById("trayThemeBtn").addEventListener("click", function () {
      setTrayOpen(false);
      toggleTheme();
    });

    document.getElementById("trayNotifyBtn").addEventListener("click", function () {
      setTrayOpen(false);
      showOsToast("TokenTray Test Alert", "Desktop reset notifications are active.");
    });

    // Sidebar toggle
    document.getElementById("sidebarToggleBtn").addEventListener("click", function () {
      state.sidebarOpen = !state.sidebarOpen;
      document.getElementById("macSidebar").classList.toggle("collapsed", !state.sidebarOpen);
      document.getElementById("macWindow").classList.toggle("sidebar-hidden", !state.sidebarOpen);
    });

    // Sidebar & mobile filter clicks
    var handleFilterClick = function (target) {
      var btn = target.closest("[data-view], [data-provider]");
      if (!btn) return;
      var view = btn.getAttribute("data-view");
      var prov = btn.getAttribute("data-provider");
      if (view) {
        state.providerFilter = "All";
        state.statusFilter = view;
      } else if (prov) {
        state.statusFilter = "all";
        state.providerFilter = prov;
      }
      state.openPopoverId = null;
      syncFilterSelection();
      renderStageFull();
    };

    sidebarEl.addEventListener("click", function (e) { handleFilterClick(e.target); });
    document.getElementById("mobileFilterBar").addEventListener("click", function (e) { handleFilterClick(e.target); });

    // Jump to Calendar from Bento Tile C
    document.getElementById("jumpToCalendarBtn").addEventListener("click", function () {
      state.providerFilter = "All";
      state.statusFilter = "calendar";
      state.openPopoverId = null;
      syncFilterSelection();
      renderStageFull();
      document.getElementById("stage").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Search field
    var searchInput = document.getElementById("stageSearchInput");
    var searchClear = document.getElementById("stageSearchClear");
    var searchKbd = document.getElementById("stageSearchKbd");

    var syncSearchAffordances = function () {
      var hasVal = searchInput.value.length > 0;
      searchClear.hidden = !hasVal;
      if (searchKbd) searchKbd.hidden = hasVal;
    };

    searchInput.addEventListener("input", function () {
      state.searchQuery = searchInput.value;
      syncSearchAffordances();
      renderStageFull();
    });

    searchClear.addEventListener("click", function () {
      searchInput.value = "";
      state.searchQuery = "";
      syncSearchAffordances();
      searchInput.focus();
      renderStageFull();
    });

    // Scoped keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement && document.activeElement.tagName;
      var inTextInput = tag === "INPUT" || tag === "TEXTAREA";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        if (state.isHoveringStage || desktopStage.contains(document.activeElement)) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      } else if (e.key === "/" && !inTextInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === "Escape") {
        if (state.trayOpen) setTrayOpen(false);
        if (state.openPopoverId) {
          state.openPopoverId = null;
          renderStageFull();
        }
        var modal = document.getElementById("addAccountModal");
        if (modal && !modal.hidden) closeAddAccountModal();
      }
    });

    // Toolbar Test Alert & Add Account
    document.getElementById("stageTestAlertBtn").addEventListener("click", function () {
      showOsToast("Gemini Pro #3 is Ready", "Gemini (AI Pro) cooldown finished. Switch to Chrome Profile 3.");
    });

    document.getElementById("stageAddBtn").addEventListener("click", openAddAccountModal);

    // Stage Footer Controls
    document.getElementById("simulateResetBtn").addEventListener("click", function () {
      var nowMs = Date.now();
      var stats = computeStats(nowMs);
      var target = stats.nextResetAccount;
      if (!target) {
        target = state.accounts.find(function (a) { return a.sessionWindow.enabled; }) || state.accounts[0];
        if (!target) return;
      }
      target.inUse = false;
      var soon = new Date(nowMs + 3000).toISOString();
      if (deriveAccountStatus(target, nowMs) === "weekly_cap" || !target.sessionWindow.enabled) {
        target.weeklyWindow.enabled = true;
        target.weeklyWindow.startedAt = new Date(nowMs - 60000).toISOString();
        target.weeklyWindow.resetAt = soon;
      } else {
        target.sessionWindow.enabled = true;
        target.sessionWindow.startedAt = new Date(nowMs - 60000).toISOString();
        target.sessionWindow.resetAt = soon;
      }
      state.openPopoverId = null;
      renderStageFull();
    });

    document.getElementById("resetDemoBtn").addEventListener("click", function () {
      state.accounts = createInitialAccounts(Date.now());
      state.providerFilter = "All";
      state.statusFilter = "all";
      state.searchQuery = "";
      state.openPopoverId = null;
      searchInput.value = "";
      syncSearchAffordances();
      syncFilterSelection();
      renderStageFull();
    });

    // Delegated clicks inside #accountGroups
    var accountGroups = document.getElementById("accountGroups");
    accountGroups.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      var id = btn.getAttribute("data-id");

      if (action === "cal-day") {
        state.calDateKey = btn.getAttribute("data-day");
        renderStageFull();
        return;
      }
      if (action === "cal-prev") {
        if (state.calMonth === 0) {
          state.calYear -= 1;
          state.calMonth = 11;
        } else {
          state.calMonth -= 1;
        }
        renderStageFull();
        return;
      }
      if (action === "cal-next") {
        if (state.calMonth === 11) {
          state.calYear += 1;
          state.calMonth = 0;
        } else {
          state.calMonth += 1;
        }
        renderStageFull();
        return;
      }
      if (action === "cal-today") {
        var td = new Date();
        state.calYear = td.getFullYear();
        state.calMonth = td.getMonth();
        state.calDateKey = toDateKey(td);
        renderStageFull();
        return;
      }

      if (action === "clear-filters") {
        state.providerFilter = "All";
        state.statusFilter = "all";
        state.searchQuery = "";
        searchInput.value = "";
        syncSearchAffordances();
        syncFilterSelection();
        renderStageFull();
        return;
      }

      if (action === "close-popover") {
        state.openPopoverId = null;
        renderStageFull();
        return;
      }

      var acc = state.accounts.find(function (a) { return a.id === id; });
      if (!acc) return;

      if (action === "copy-label") {
        state.copiedId = acc.id;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(acc.label).catch(function () {});
        }
        renderStageFull();
        window.setTimeout(function () {
          if (state.copiedId === acc.id) {
            state.copiedId = null;
            renderStageFull();
          }
        }, 1400);
        return;
      }

      if (action === "toggle-use") {
        acc.inUse = !acc.inUse;
        state.openPopoverId = null;
        renderStageFull();
        return;
      }

      if (action === "toggle-popover") {
        e.stopPropagation();
        state.popoverDraft = "";
        state.openPopoverId = state.openPopoverId === acc.id ? null : acc.id;
        renderStageFull();
        return;
      }

      if (action === "reset-now") {
        acc.sessionWindow.startedAt = null;
        acc.sessionWindow.resetAt = null;
        acc.weeklyWindow.startedAt = null;
        acc.weeklyWindow.resetAt = null;
        renderStageFull();
        return;
      }

      if (action === "default-hit") {
        var now = new Date();
        acc.inUse = false;
        if (acc.sessionWindow.enabled) {
          acc.sessionWindow.startedAt = now.toISOString();
          acc.sessionWindow.resetAt = new Date(now.getTime() + acc.sessionWindow.durationMinutes * 60000).toISOString();
        } else {
          acc.weeklyWindow.enabled = true;
          acc.weeklyWindow.startedAt = now.toISOString();
          acc.weeklyWindow.resetAt = new Date(now.getTime() + 7 * 86400000).toISOString();
        }
        state.openPopoverId = null;
        renderStageFull();
        return;
      }

      if (action === "weekly-hit") {
        var nowW = new Date();
        acc.inUse = false;
        acc.weeklyWindow.enabled = true;
        acc.weeklyWindow.startedAt = nowW.toISOString();
        acc.weeklyWindow.resetAt = new Date(nowW.getTime() + 7 * 86400000).toISOString();
        state.openPopoverId = null;
        renderStageFull();
      }
    });

    // Live input & submit inside LimitHitPopover
    accountGroups.addEventListener("input", function (e) {
      if (!e.target.classList.contains("popover-input")) return;
      state.popoverDraft = e.target.value;
      var form = e.target.closest("[data-popover-form]");
      if (!form) return;
      var id = form.getAttribute("data-popover-form");
      var parsed = parseFlexibleResetInput(state.popoverDraft, Date.now());
      var hintEl = form.querySelector('[data-popover-hint="' + id + '"]');
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = !parsed;
      if (hintEl) {
        if (!state.popoverDraft.trim()) {
          hintEl.innerHTML = '<span style="color:var(--text-tertiary)">Try “4:30 PM”, “18:45”, or “2h 15m”</span>';
        } else if (parsed) {
          hintEl.innerHTML =
            '<span style="color:var(--status-cooling)">' +
            escapeHtml(formatResetClockTime(parsed.date.toISOString(), Date.now())) +
            " · in " +
            escapeHtml(formatCompactDuration(parsed.date.getTime() - Date.now())) +
            "</span>";
        } else {
          hintEl.innerHTML = '<span style="color:var(--status-weekly)">Enter a time (4:30 PM) or duration (2h 15m)</span>';
        }
      }
    });

    accountGroups.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-popover-form]");
      if (!form) return;
      e.preventDefault();
      var id = form.getAttribute("data-popover-form");
      var acc = state.accounts.find(function (a) { return a.id === id; });
      var parsed = parseFlexibleResetInput(state.popoverDraft, Date.now());
      if (!acc || !parsed) return;

      var now = new Date();
      acc.inUse = false;
      if (acc.sessionWindow.enabled) {
        acc.sessionWindow.startedAt = now.toISOString();
        acc.sessionWindow.resetAt = parsed.date.toISOString();
      } else {
        acc.weeklyWindow.enabled = true;
        acc.weeklyWindow.startedAt = now.toISOString();
        acc.weeklyWindow.resetAt = parsed.date.toISOString();
      }
      state.openPopoverId = null;
      state.popoverDraft = "";
      renderStageFull();
    });

    // Outside click closes Tray Dropdown & Limit Hit Popover
    document.addEventListener("mousedown", function (e) {
      if (state.trayOpen) {
        var trayRight = document.querySelector(".menubar-right");
        if (trayRight && !trayRight.contains(e.target)) {
          setTrayOpen(false);
        }
      }
      if (state.openPopoverId) {
        var pop = document.querySelector('[data-popover-root="' + state.openPopoverId + '"]');
        var trig = e.target.closest('[data-action="toggle-popover"]');
        if (pop && !pop.contains(e.target) && (!trig || trig.getAttribute("data-id") !== state.openPopoverId)) {
          state.openPopoverId = null;
          renderStageFull();
        }
      }
    });

    // Add Account Modal wiring
    document.getElementById("closeAddModalBtn").addEventListener("click", closeAddAccountModal);
    document.getElementById("cancelAddModalBtn").addEventListener("click", closeAddAccountModal);
    document.getElementById("addAccountModal").addEventListener("mousedown", function (e) {
      if (e.target.id === "addAccountModal") closeAddAccountModal();
    });

    document.getElementById("modalProviderSeg").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-modal-provider]");
      if (!btn) return;
      state.modalProvider = btn.getAttribute("data-modal-provider");
      document.querySelectorAll("#modalProviderSeg .segment-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      renderModalTiers();
    });

    document.getElementById("modalTierPills").addEventListener("click", function (e) {
      var pill = e.target.closest("[data-tier]");
      if (!pill) return;
      state.modalPlanTier = pill.getAttribute("data-tier");
      document.querySelectorAll("#modalTierPills .tier-pill").forEach(function (el) {
        el.classList.toggle("active", el === pill);
      });
    });

    document.getElementById("addAccountForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var labelVal = document.getElementById("modalLabelInput").value.trim();
      var profileVal = document.getElementById("modalProfileInput").value.trim();
      if (!labelVal) return;
      var preset = getPreset(state.modalProvider, state.modalPlanTier);
      state.accounts.push({
        id: "demo-user-" + Date.now(),
        provider: state.modalProvider,
        planTier: state.modalPlanTier,
        label: labelVal,
        profileHint: profileVal,
        sessionWindow: {
          enabled: preset ? preset.sessionEnabled : true,
          durationMinutes: preset ? preset.sessionDurationMinutes : 300,
          startedAt: null,
          resetAt: null
        },
        weeklyWindow: {
          enabled: preset ? preset.weeklyEnabled : false,
          durationDays: 7,
          startedAt: null,
          resetAt: null
        },
        creditsNote: "",
        notifyOnReset: true,
        inUse: false
      });
      closeAddAccountModal();
      renderStageFull();
    });

    // Playground wiring
    var pgInput = document.getElementById("pgInput");
    pgInput.addEventListener("input", function () {
      evaluatePlayground(pgInput.value);
    });

    document.getElementById("pgChips").addEventListener("click", function (e) {
      var chip = e.target.closest("[data-expr]");
      if (!chip) return;
      var expr = chip.getAttribute("data-expr");
      pgInput.value = expr;
      evaluatePlayground(expr);
    });

    document.getElementById("pgApplyBtn").addEventListener("click", function () {
      var parsed = parseFlexibleResetInput(pgInput.value, Date.now());
      if (!parsed) return;
      var target =
        state.accounts.find(function (a) {
          var st = deriveAccountStatus(a, Date.now());
          return (st === "ready" || st === "in_use") && a.sessionWindow.enabled;
        }) || state.accounts[0];
      if (!target) return;
      target.inUse = false;
      var nowIso = new Date().toISOString();
      if (target.sessionWindow.enabled) {
        target.sessionWindow.startedAt = nowIso;
        target.sessionWindow.resetAt = parsed.date.toISOString();
      } else {
        target.weeklyWindow.enabled = true;
        target.weeklyWindow.startedAt = nowIso;
        target.weeklyWindow.resetAt = parsed.date.toISOString();
      }
      renderStageFull();
      showOsToast(
        "Cooldown Applied in Demo",
        target.label + " set to " + formatResetClockTime(parsed.date.toISOString(), Date.now()) + "."
      );
      document.getElementById("stage").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Preset tabs wiring (click + hover aura)
    var presetTabsEl = document.getElementById("presetTabs");
    presetTabsEl.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-preset-provider]");
      if (!tab) return;
      state.activePresetProvider = tab.getAttribute("data-preset-provider");
      renderPresetMatrix();
    });
    presetTabsEl.addEventListener("mouseover", function (e) {
      var tab = e.target.closest("[data-preset-provider]");
      var tile = document.getElementById("presets");
      if (tab && tile) tile.setAttribute("data-provider-aura", tab.getAttribute("data-preset-provider"));
    });
    presetTabsEl.addEventListener("mouseleave", function () {
      var tile = document.getElementById("presets");
      if (tile) tile.setAttribute("data-provider-aura", state.activePresetProvider);
    });

    // JSON Copy & Export wiring
    document.getElementById("copyJsonBtn").addEventListener("click", function (e) {
      var jsonStr = JSON.stringify(getJsonPayloadObject(), null, 2);
      copyTextWithFeedback(jsonStr, e.currentTarget, "Copied!");
    });

    document.getElementById("exportDemoBtn").addEventListener("click", function () {
      var payload = JSON.stringify(
        {
          app: "TokenTray",
          exportedAt: new Date().toISOString(),
          version: 1,
          accounts: state.accounts
        },
        null,
        2
      );
      var blob = new Blob([payload], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "tokentray-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Build-from-source copy button
    document.getElementById("copyBuildBtn").addEventListener("click", function (e) {
      var cmd = document.getElementById("buildCmdText").textContent;
      copyTextWithFeedback(cmd, e.currentTarget, "Copied!");
    });

    // Initial render + 1-second timer tick
    syncFilterSelection();
    renderStageFull();
    evaluatePlayground(pgInput.value);
    renderPresetMatrix();

    window.setInterval(tickStageInPlace, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

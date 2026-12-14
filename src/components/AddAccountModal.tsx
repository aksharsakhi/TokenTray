import React, { useEffect, useMemo, useState } from "react";
import { RotateCcw, Trash2, X } from "lucide-react";
import { Account, Provider } from "../types/account";
import {
  getPreset,
  getPresetsForProvider,
  PROVIDERS,
} from "../utils/presets";
import {
  deriveAccountStatus,
  formatCompactDuration,
  formatResetClockTime,
  parseFlexibleResetInput,
} from "../utils/time";
import { AppleSwitch } from "./AppleSwitch";
import { ProviderIcon } from "./ProviderIcon";

interface AddAccountModalProps {
  editingAccount: Account | null;
  onClose: () => void;
  onSave: (data: Omit<Account, "id">, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const PROFILE_SUGGESTIONS = [
  "Arc Work",
  "Chrome Profile 1",
  "Chrome Profile 2",
  "Safari",
  "CLI",
];

const QUICK_COOLDOWN_HOURS = [1, 3, 5, 12, 24];

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  editingAccount,
  onClose,
  onSave,
  onDelete,
}) => {
  const initialTotalMins = editingAccount?.sessionWindow.durationMinutes ?? 300;
  const initialStatus = editingAccount
    ? deriveAccountStatus(editingAccount, Date.now())
    : "ready";

  const [provider, setProvider] = useState<Provider>(
    editingAccount?.provider ?? "Gemini"
  );
  const [planTier, setPlanTier] = useState<string>(
    editingAccount?.planTier ?? "AI Pro"
  );
  const [label, setLabel] = useState<string>(editingAccount?.label ?? "");
  const [profileHint, setProfileHint] = useState<string>(
    editingAccount?.profileHint ?? ""
  );
  const [creditsNote, setCreditsNote] = useState<string>(
    editingAccount?.creditsNote ?? ""
  );
  const [sessionEnabled, setSessionEnabled] = useState<boolean>(
    editingAccount?.sessionWindow.enabled ?? true
  );
  const [sessionHours, setSessionHours] = useState<string>(
    String(Math.floor(initialTotalMins / 60))
  );
  const [sessionMinutes, setSessionMinutes] = useState<string>(
    String(initialTotalMins % 60)
  );
  const [weeklyEnabled, setWeeklyEnabled] = useState<boolean>(
    editingAccount?.weeklyWindow.enabled ?? false
  );
  const [weeklyDays, setWeeklyDays] = useState<string>(
    String(editingAccount?.weeklyWindow.durationDays ?? 7)
  );
  const [notifyOnReset, setNotifyOnReset] = useState<boolean>(
    editingAccount?.notifyOnReset ?? true
  );

  // Editable status / active timer controls
  const [inUse, setInUse] = useState<boolean>(editingAccount?.inUse ?? false);
  const [sessionResetAt, setSessionResetAt] = useState<string | null>(
    editingAccount?.sessionWindow.resetAt ?? null
  );
  const [sessionStartedAt, setSessionStartedAt] = useState<string | null>(
    editingAccount?.sessionWindow.startedAt ?? null
  );
  const [weeklyResetAt, setWeeklyResetAt] = useState<string | null>(
    editingAccount?.weeklyWindow.resetAt ?? null
  );
  const [weeklyStartedAt, setWeeklyStartedAt] = useState<string | null>(
    editingAccount?.weeklyWindow.startedAt ?? null
  );
  const [timerOverrideText, setTimerOverrideText] = useState<string>("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const availablePresets = getPresetsForProvider(provider);

  const applyPresetValues = (
    nextProvider: Provider,
    nextTier: string
  ) => {
    const preset = getPreset(nextProvider, nextTier);
    if (preset) {
      setSessionEnabled(preset.sessionEnabled);
      setSessionHours(String(Math.floor(preset.sessionDurationMinutes / 60)));
      setSessionMinutes(String(preset.sessionDurationMinutes % 60));
      setWeeklyEnabled(preset.weeklyEnabled);
      setWeeklyDays(String(preset.weeklyDurationDays));
    }
  };

  const handleProviderChange = (nextProvider: Provider) => {
    setProvider(nextProvider);
    const presets = getPresetsForProvider(nextProvider);
    if (presets.length > 0) {
      const first = presets[0];
      setPlanTier(first.planTier);
      applyPresetValues(nextProvider, first.planTier);
    }
  };

  const handleTierChange = (nextTier: string) => {
    setPlanTier(nextTier);
    applyPresetValues(provider, nextTier);
  };

  const totalSessionMinutes = useMemo(() => {
    const h = Math.max(0, parseInt(sessionHours || "0", 10) || 0);
    const m = Math.max(0, parseInt(sessionMinutes || "0", 10) || 0);
    return Math.max(1, h * 60 + m);
  }, [sessionHours, sessionMinutes]);

  const parsedTimerOverride = useMemo(
    () => parseFlexibleResetInput(timerOverrideText, Date.now()),
    [timerOverrideText]
  );

  const activeTimerIso = useMemo(() => {
    const now = Date.now();
    if (weeklyEnabled && weeklyResetAt && Date.parse(weeklyResetAt) > now) {
      return { kind: "weekly" as const, iso: weeklyResetAt };
    }
    if (sessionEnabled && sessionResetAt && Date.parse(sessionResetAt) > now) {
      return { kind: "session" as const, iso: sessionResetAt };
    }
    return null;
  }, [weeklyEnabled, weeklyResetAt, sessionEnabled, sessionResetAt]);

  const handleApplyTimerOverride = () => {
    if (!parsedTimerOverride) return;
    const nowIso = new Date().toISOString();
    const targetIso = parsedTimerOverride.date.toISOString();
    setInUse(false);
    if (sessionEnabled) {
      setSessionStartedAt(nowIso);
      setSessionResetAt(targetIso);
    } else {
      setWeeklyEnabled(true);
      setWeeklyStartedAt(nowIso);
      setWeeklyResetAt(targetIso);
    }
    setTimerOverrideText("");
  };

  const handleClearActiveTimers = () => {
    setSessionStartedAt(null);
    setSessionResetAt(null);
    setWeeklyStartedAt(null);
    setWeeklyResetAt(null);
    setTimerOverrideText("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return;

    const parsedWeeklyDays = Math.max(
      1,
      Math.min(365, parseInt(weeklyDays || "7", 10) || 7)
    );

    onSave(
      {
        provider,
        planTier: planTier.trim() || "Custom",
        label: trimmedLabel,
        profileHint: profileHint.trim(),
        creditsNote: creditsNote.trim(),
        sessionWindow: {
          enabled: sessionEnabled,
          durationMinutes: totalSessionMinutes,
          startedAt: sessionStartedAt,
          resetAt: sessionResetAt,
        },
        weeklyWindow: {
          enabled: weeklyEnabled,
          durationDays: parsedWeeklyDays,
          startedAt: weeklyStartedAt,
          resetAt: weeklyResetAt,
        },
        notifyOnReset,
        inUse,
      },
      editingAccount?.id
    );
    onClose();
  };

  const activePresetInfo = getPreset(provider, planTier);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[3px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="apple-sheet w-full max-w-[500px] max-h-[90vh] flex flex-col rounded-[16px] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-hairline)] shrink-0">
          <h2
            id="account-modal-title"
            className="text-[15px] font-semibold text-[var(--text-primary)]"
          >
            {editingAccount ? "Edit Account" : "Add AI Account"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 flex flex-col gap-4 overflow-y-auto"
        >
          {/* 1. Provider Segmented Picker */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Provider
            </label>
            <div
              className="grid grid-cols-4 gap-1 p-1 rounded-[9px]"
              style={{ backgroundColor: "var(--bg-segment)" }}
            >
              {PROVIDERS.map((p) => {
                const active = provider === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProviderChange(p)}
                    className={`apple-press py-1.5 px-1.5 rounded-[7px] text-[11px] font-medium truncate cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      active
                        ? "text-[var(--text-primary)] shadow-xs"
                        : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                    }`}
                    style={
                      active
                        ? { backgroundColor: "var(--bg-segment-active)" }
                        : undefined
                    }
                  >
                    <ProviderIcon provider={p} size="sm" />
                    <span className="truncate">
                      {p === "ChatGPT / Codex" ? "Codex" : p}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Plan Tier Presets */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Plan Tier
            </label>
            {provider === "Custom" ? (
              <input
                type="text"
                value={planTier}
                onChange={(e) => setPlanTier(e.target.value)}
                placeholder="e.g. Cursor Pro, Perplexity Pro, API Tier 2"
                className="w-full px-3 py-1.5 rounded-[8px] text-[13px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] select-text"
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {availablePresets.map((preset) => {
                  const selected = planTier === preset.planTier;
                  return (
                    <button
                      key={preset.planTier}
                      type="button"
                      onClick={() => handleTierChange(preset.planTier)}
                      className={`apple-press px-3 py-1.5 rounded-[8px] text-[12px] font-medium border cursor-pointer ${
                        selected
                          ? "border-transparent text-white"
                          : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                      }`}
                      style={
                        selected
                          ? { backgroundColor: "var(--accent)" }
                          : { backgroundColor: "var(--bg-surface-secondary)" }
                      }
                    >
                      {preset.planTier}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="text-[11px] text-[var(--text-tertiary)] mt-1.5">
              {activePresetInfo?.description ??
                "Customize any cooling window duration below."}
            </p>
          </div>

          {/* 3. Account Label / Email */}
          <div>
            <label
              htmlFor="account-label-input"
              className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1"
            >
              Account Label or Email
            </label>
            <input
              id="account-label-input"
              type="text"
              required
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. akshar.work@gmail.com or Gemini Pro #2"
              className="w-full px-3 py-2 rounded-[8px] text-[13px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
            />
          </div>

          {/* 4. Profile Hint & Credits Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="profile-hint-input"
                className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1"
              >
                Browser / Profile Hint
              </label>
              <input
                id="profile-hint-input"
                type="text"
                value={profileHint}
                onChange={(e) => setProfileHint(e.target.value)}
                placeholder="e.g. Chrome Profile 3"
                className="w-full px-3 py-1.5 rounded-[8px] text-[13px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {PROFILE_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setProfileHint(s)}
                    className="px-1.5 py-0.5 rounded-[5px] text-[10px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="credits-note-input"
                className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1"
              >
                Credits / Note (Optional)
              </label>
              <input
                id="credits-note-input"
                type="text"
                value={creditsNote}
                onChange={(e) => setCreditsNote(e.target.value)}
                placeholder="e.g. 2 banked resets"
                className="w-full px-3 py-1.5 rounded-[8px] text-[13px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
              />
            </div>
          </div>

          {/* 5. Manual Cooling Period Configuration */}
          <div
            className="rounded-[11px] p-3.5 flex flex-col gap-3 border border-[var(--border-hairline)]"
            style={{ backgroundColor: "var(--bg-surface-secondary)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                  Session Cooling Period
                </div>
                <div className="text-[11px] text-[var(--text-tertiary)]">
                  Auto-filled from plan · adjust manually anytime
                </div>
              </div>
              <AppleSwitch
                checked={sessionEnabled}
                onChange={setSessionEnabled}
                ariaLabel="Toggle session cooldown window"
              />
            </div>

            {sessionEnabled && (
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1">
                    {QUICK_COOLDOWN_HOURS.map((hrs) => {
                      const isMatch = totalSessionMinutes === hrs * 60;
                      return (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => {
                            setSessionHours(String(hrs));
                            setSessionMinutes("0");
                          }}
                          className={`px-2 py-0.5 rounded-[6px] text-[11px] font-medium border cursor-pointer ${
                            isMatch
                              ? "border-transparent text-white"
                              : "border-[var(--border-hairline)] text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)]"
                          }`}
                          style={
                            isMatch
                              ? { backgroundColor: "var(--accent)" }
                              : undefined
                          }
                        >
                          {hrs}h
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      max="720"
                      value={sessionHours}
                      onChange={(e) => setSessionHours(e.target.value)}
                      aria-label="Session cooldown hours"
                      className="w-14 px-2 py-1 rounded-[6px] text-[12px] text-right font-mono-tabular border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                    />
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      h
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={sessionMinutes}
                      onChange={(e) => setSessionMinutes(e.target.value)}
                      aria-label="Session cooldown minutes"
                      className="w-14 px-2 py-1 rounded-[6px] text-[12px] text-right font-mono-tabular border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                    />
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      m
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
              <div className="flex items-center gap-2.5">
                <span className="text-[12px] font-medium text-[var(--text-primary)]">
                  Weekly / Long Cap
                </span>
                {weeklyEnabled && (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={weeklyDays}
                      onChange={(e) => setWeeklyDays(e.target.value)}
                      aria-label="Weekly cap period in days"
                      className="w-14 px-2 py-0.5 rounded-[6px] text-[12px] text-right font-mono-tabular border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                    />
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      days
                    </span>
                  </div>
                )}
              </div>
              <AppleSwitch
                checked={weeklyEnabled}
                onChange={setWeeklyEnabled}
                ariaLabel="Toggle weekly cap tracking"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)]">
              <span className="text-[12px] font-medium text-[var(--text-primary)]">
                Notify when timer resets
              </span>
              <AppleSwitch
                checked={notifyOnReset}
                onChange={setNotifyOnReset}
                ariaLabel="Toggle notify on reset"
              />
            </div>
          </div>

          {/* 6. Active Timer & Status Editing (when editing) */}
          {editingAccount && (
            <div
              className="rounded-[11px] p-3.5 flex flex-col gap-2.5 border border-[var(--border-hairline)]"
              style={{ backgroundColor: "var(--bg-surface-secondary)" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                  Active Status &amp; Timer
                </span>
                {activeTimerIso ? (
                  <button
                    type="button"
                    onClick={handleClearActiveTimers}
                    className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer hover:underline"
                    style={{ color: "var(--status-ready)" }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear Cooldown
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--text-tertiary)]">
                      Mark In Use
                    </span>
                    <AppleSwitch
                      checked={inUse}
                      onChange={setInUse}
                      ariaLabel="Toggle account in use"
                    />
                  </div>
                )}
              </div>

              {activeTimerIso ? (
                <div className="text-[12px] text-[var(--text-secondary)]">
                  Currently{" "}
                  <strong
                    style={{
                      color:
                        initialStatus === "weekly_cap"
                          ? "var(--status-weekly)"
                          : "var(--status-cooling)",
                    }}
                  >
                    {activeTimerIso.kind === "weekly"
                      ? "Weekly Cap Hit"
                      : "Cooling Down"}
                  </strong>{" "}
                  · {formatResetClockTime(activeTimerIso.iso)} (
                  {formatCompactDuration(
                    Math.max(0, Date.parse(activeTimerIso.iso) - Date.now())
                  )}
                  )
                </div>
              ) : null}

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={timerOverrideText}
                  onChange={(e) => setTimerOverrideText(e.target.value)}
                  placeholder="Set or adjust reset: 4:30 PM or 2h 15m"
                  aria-label="Adjust active cooldown timer"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-[7px] text-[12px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
                />
                <button
                  type="button"
                  disabled={!parsedTimerOverride}
                  onClick={handleApplyTimerOverride}
                  className="apple-press px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              </div>
              {parsedTimerOverride && (
                <div
                  className="text-[11px]"
                  style={{ color: "var(--status-cooling)" }}
                >
                  Will reset {formatResetClockTime(parsedTimerOverride.date.toISOString())}
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2 shrink-0">
            {editingAccount && onDelete ? (
              confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(editingAccount.id);
                      onClose();
                    }}
                    className="apple-press px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium text-white cursor-pointer"
                    style={{ backgroundColor: "var(--status-weekly-dot)" }}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1.5 text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="apple-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium cursor-pointer hover:bg-[var(--status-weekly-bg)]"
                  style={{ color: "var(--status-weekly)" }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )
            ) : (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Stored locally · No passwords
              </span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="apple-press px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="apple-press px-4 py-1.5 rounded-[8px] text-[13px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: "var(--accent)" }}
              >
                {editingAccount ? "Save Changes" : "Add Account"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

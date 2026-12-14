import React, { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { Account, Provider } from "../types/account";
import {
  getPreset,
  getPresetsForProvider,
  PROVIDERS,
} from "../utils/presets";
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

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  editingAccount,
  onClose,
  onSave,
  onDelete,
}) => {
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
  const [durationHours, setDurationHours] = useState<string>(
    String((editingAccount?.sessionWindow.durationMinutes ?? 300) / 60)
  );
  const [weeklyEnabled, setWeeklyEnabled] = useState<boolean>(
    editingAccount?.weeklyWindow.enabled ?? false
  );
  const [notifyOnReset, setNotifyOnReset] = useState<boolean>(
    editingAccount?.notifyOnReset ?? true
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const availablePresets = getPresetsForProvider(provider);

  const handleProviderChange = (nextProvider: Provider) => {
    setProvider(nextProvider);
    const presets = getPresetsForProvider(nextProvider);
    if (presets.length > 0) {
      const first = presets[0];
      setPlanTier(first.planTier);
      setSessionEnabled(first.sessionEnabled);
      setDurationHours(String(first.sessionDurationMinutes / 60));
      setWeeklyEnabled(first.weeklyEnabled);
    }
  };

  const handleTierChange = (nextTier: string) => {
    setPlanTier(nextTier);
    const preset = getPreset(provider, nextTier);
    if (preset) {
      setSessionEnabled(preset.sessionEnabled);
      setDurationHours(String(preset.sessionDurationMinutes / 60));
      setWeeklyEnabled(preset.weeklyEnabled);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return;

    const parsedHours = parseFloat(durationHours);
    const durationMinutes =
      !Number.isNaN(parsedHours) && parsedHours > 0
        ? Math.round(parsedHours * 60)
        : 300;

    onSave(
      {
        provider,
        planTier: planTier.trim() || "Custom",
        label: trimmedLabel,
        profileHint: profileHint.trim(),
        creditsNote: creditsNote.trim(),
        sessionWindow: {
          enabled: sessionEnabled,
          durationMinutes,
          startedAt: editingAccount?.sessionWindow.startedAt ?? null,
          resetAt: editingAccount?.sessionWindow.resetAt ?? null,
        },
        weeklyWindow: {
          enabled: weeklyEnabled,
          startedAt: editingAccount?.weeklyWindow.startedAt ?? null,
          resetAt: editingAccount?.weeklyWindow.resetAt ?? null,
        },
        notifyOnReset,
        inUse: editingAccount?.inUse ?? false,
      },
      editingAccount?.id
    );
    onClose();
  };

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
        className="apple-sheet w-full max-w-[460px] rounded-[16px] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-hairline)]">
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

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* Provider Segmented Picker */}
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

          {/* Plan Tier Presets */}
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Plan Tier
            </label>
            {provider === "Custom" ? (
              <input
                type="text"
                value={planTier}
                onChange={(e) => setPlanTier(e.target.value)}
                placeholder="e.g. API Tier 2, Team, Pro"
                className="w-full px-3 py-2 rounded-[8px] text-[13px] border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)] select-text"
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
              {getPreset(provider, planTier)?.description ??
                "Configure custom cooldown window below."}
            </p>
          </div>

          {/* Account Label / Email */}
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

          {/* Profile Hint & Credits Note */}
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

          {/* Limit Windows Configuration */}
          <div
            className="rounded-[10px] p-3 flex flex-col gap-2.5 border border-[var(--border-hairline)]"
            style={{ backgroundColor: "var(--bg-surface-secondary)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sessionEnabled}
                  onChange={(e) => setSessionEnabled(e.target.checked)}
                  className="accent-[var(--accent)] w-3.5 h-3.5"
                />
                Session cooldown window
              </label>
              {sessionEnabled && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0.1"
                    max="720"
                    step="0.5"
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    aria-label="Session duration in hours"
                    className="w-16 px-2 py-1 rounded-[6px] text-[12px] text-right font-mono-tabular border border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-primary)]"
                  />
                  <span className="text-[11px] text-[var(--text-tertiary)]">
                    hours
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={weeklyEnabled}
                  onChange={(e) => setWeeklyEnabled(e.target.checked)}
                  className="accent-[var(--accent)] w-3.5 h-3.5"
                />
                Weekly cap tracking enabled
              </label>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-[var(--border-hairline)]">
              <label className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyOnReset}
                  onChange={(e) => setNotifyOnReset(e.target.checked)}
                  className="accent-[var(--accent)] w-3.5 h-3.5"
                />
                Notify when timer resets
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2">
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

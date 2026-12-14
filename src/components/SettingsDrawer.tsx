import React, { useEffect, useState } from "react";
import {
  Bell,
  Download,
  Monitor,
  Moon,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Account, AppSettings, ThemePreference } from "../types/account";
import {
  exportAccountsToFile,
  importAccountsFromFile,
} from "../utils/storage";
import { sendResetNotification } from "../utils/tauriBridge";

interface SettingsDrawerProps {
  settings: AppSettings;
  accounts: Account[];
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onReplaceAccounts: (accounts: Account[]) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  settings,
  accounts,
  onClose,
  onUpdateSettings,
  onReplaceAccounts,
  onLoadDemo,
  onClearAll,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const showNotice = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleExport = async () => {
    try {
      const ok = await exportAccountsToFile(accounts);
      if (ok) showNotice(`Exported ${accounts.length} accounts to JSON.`);
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : "Failed to export backup."
      );
    }
  };

  const handleImport = async () => {
    try {
      const imported = await importAccountsFromFile();
      if (imported) {
        onReplaceAccounts(imported);
        showNotice(`Imported ${imported.length} accounts.`);
      }
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : "Invalid JSON backup file."
      );
    }
  };

  const handleTestNotification = async () => {
    await sendResetNotification(
      "TokenTray Test Alert",
      "Desktop reset notifications are active."
    );
    showNotice("Test notification triggered.");
  };

  const themeOptions: Array<{
    value: ThemePreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: "system", label: "Auto", icon: <Monitor className="w-3.5 h-3.5" /> },
    { value: "light", label: "Light", icon: <Sun className="w-3.5 h-3.5" /> },
    { value: "dark", label: "Dark", icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="TokenTray Settings"
        className="apple-drawer w-full max-w-[360px] h-full flex flex-col border-l border-[var(--border-hairline)]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {feedback && (
            <div
              role="status"
              className="px-3 py-2 rounded-[9px] text-[12px] font-medium"
              style={{
                backgroundColor: "var(--accent-tint)",
                color: "var(--accent)",
              }}
            >
              {feedback}
            </div>
          )}

          {/* Appearance */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)] mb-2">
              Appearance
            </h3>
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-[9px]"
              style={{ backgroundColor: "var(--bg-segment)" }}
            >
              {themeOptions.map((opt) => {
                const active = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: opt.value })}
                    className={`apple-press flex items-center justify-center gap-1.5 py-1.5 rounded-[7px] text-[12px] font-medium cursor-pointer ${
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
                    {opt.icon}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alerts & Startup */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)] mb-2">
              Behavior
            </h3>
            <div
              className="rounded-[11px] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
              style={{ backgroundColor: "var(--bg-surface-secondary)" }}
            >
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <div>
                  <div className="text-[13px] font-medium text-[var(--text-primary)]">
                    OS Reset Notifications
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)]">
                    Alert when cooled-down accounts become Ready
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notificationsEnabled}
                  onChange={(e) =>
                    onUpdateSettings({
                      notificationsEnabled: e.target.checked,
                    })
                  }
                  aria-label="Toggle OS reset notifications"
                  className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5">
                <div>
                  <div className="text-[13px] font-medium text-[var(--text-primary)]">
                    Launch at Startup
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)]">
                    Start TokenTray automatically in the menu bar
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.launchAtStartup}
                  onChange={(e) =>
                    onUpdateSettings({ launchAtStartup: e.target.checked })
                  }
                  aria-label="Toggle launch at startup"
                  className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="px-3.5 py-2">
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="apple-press inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  <Bell className="w-3.5 h-3.5" />
                  Send Test Notification
                </button>
              </div>
            </div>
          </div>

          {/* Backup & Restore */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)] mb-2">
              Backup & Restore
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="apple-press flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] text-[12px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="apple-press flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] text-[12px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
            </div>
          </div>

          {/* Demo Data & Reset */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)] mb-2">
              Demo & Data Reset
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onLoadDemo();
                  showNotice(
                    "Loaded 9 demo accounts (3 Gemini Pro, 4 Gemini Free, 1 Codex, 1 Claude Pro)."
                  );
                }}
                className="apple-press flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] text-[12px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load Demo Accounts (9 presets)
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={accounts.length === 0}
                  className="apple-press flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] text-[12px] font-medium border border-[var(--border-hairline)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[var(--status-weekly-bg)]"
                  style={{ color: "var(--status-weekly)" }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All Accounts
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                      showNotice("All accounts cleared.");
                    }}
                    className="apple-press flex-1 py-2 rounded-[9px] text-[12px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: "var(--status-weekly-dot)" }}
                  >
                    Confirm Clear ({accounts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-2 rounded-[9px] text-[12px] text-[var(--text-secondary)] border border-[var(--border-hairline)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Privacy Note */}
        <div className="px-5 py-3.5 border-t border-[var(--border-hairline)] text-[11px] text-[var(--text-tertiary)] leading-relaxed">
          TokenTray runs 100% offline. Accounts and timers are saved locally in{" "}
          <code className="font-mono-tabular">tokentray-data.json</code>. Zero
          cloud sync, zero telemetry, no passwords stored.
        </div>
      </aside>
    </div>
  );
};

import React, { useState } from "react";
import {
  Bell,
  Download,
  Monitor,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { Account, AppSettings, ThemePreference } from "../types/account";
import {
  exportAccountsToFile,
  importAccountsFromFile,
} from "../utils/storage";
import { sendResetNotification } from "../utils/tauriBridge";
import { AppleSwitch } from "./AppleSwitch";

interface SettingsPageProps {
  settings: AppSettings;
  accounts: Account[];
  onBackToAccounts: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onReplaceAccounts: (accounts: Account[]) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  accounts,
  onBackToAccounts,
  onUpdateSettings,
  onReplaceAccounts,
  onLoadDemo,
  onClearAll,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const showNotice = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2800);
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
      role="region"
      aria-label="TokenTray Settings"
      className="flex flex-col gap-5 pb-12"
    >
      {feedback && (
        <div
          role="status"
          className="px-3.5 py-2.5 rounded-[10px] text-[12.5px] font-medium"
          style={{
            backgroundColor: "var(--accent-tint)",
            color: "var(--accent)",
          }}
        >
          {feedback}
        </div>
      )}

      {/* General & Appearance */}
      <section aria-label="Appearance and system">
        <h2 className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          Appearance &amp; Startup
        </h2>
        <div
          className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            boxShadow: "var(--shadow-group)",
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Theme
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Follow macOS / Windows appearance or pick Light / Dark
              </div>
            </div>
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-[9px] shrink-0"
              style={{ backgroundColor: "var(--bg-segment)" }}
            >
              {themeOptions.map((opt) => {
                const active = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: opt.value })}
                    className={`apple-press flex items-center justify-center gap-1.5 px-3 py-1 rounded-[7px] text-[12px] font-medium cursor-pointer ${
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

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Launch at Startup
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Start TokenTray automatically in the menu bar / system tray
              </div>
            </div>
            <AppleSwitch
              checked={settings.launchAtStartup}
              onChange={(checked) =>
                onUpdateSettings({ launchAtStartup: checked })
              }
              ariaLabel="Toggle launch at startup"
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section aria-label="Notifications">
        <h2 className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          Notifications
        </h2>
        <div
          className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            boxShadow: "var(--shadow-group)",
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                OS Reset Notifications
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Alert once per reset when a cooled-down account becomes Ready
              </div>
            </div>
            <AppleSwitch
              checked={settings.notificationsEnabled}
              onChange={(checked) =>
                onUpdateSettings({ notificationsEnabled: checked })
              }
              ariaLabel="Toggle OS reset notifications"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Test Desktop Notification
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Verify OS notification permissions are active
              </div>
            </div>
            <button
              type="button"
              onClick={handleTestNotification}
              className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              Send Test Alert
            </button>
          </div>
        </div>
      </section>

      {/* Data, Backup & Demo */}
      <section aria-label="Backup and demo data">
        <h2 className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          Backup &amp; Demo Data
        </h2>
        <div
          className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            boxShadow: "var(--shadow-group)",
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                JSON Backup
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Export or restore all accounts &amp; cooldown timers locally
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExport}
                className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Demo Preset Accounts
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Load 9 realistic accounts (3 Gemini Pro, 4 Gemini Free, 1 Codex, 1 Claude Pro)
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onLoadDemo();
                showNotice("Loaded 9 demo accounts.");
              }}
              className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load Demo Accounts
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Reset All Accounts
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Remove all {accounts.length} tracked accounts from local storage
              </div>
            </div>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={accounts.length === 0}
                className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-hairline)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[var(--status-weekly-bg)] shrink-0"
                style={{ color: "var(--status-weekly)" }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All Accounts
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    showNotice("All accounts cleared.");
                  }}
                  className="apple-press px-3 py-1.5 rounded-[8px] text-[12px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: "var(--status-weekly-dot)" }}
                >
                  Confirm Clear ({accounts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 rounded-[8px] text-[12px] text-[var(--text-secondary)] border border-[var(--border-hairline)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Privacy & About */}
      <section aria-label="Privacy and about">
        <h2 className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          Privacy &amp; About
        </h2>
        <div
          className="rounded-[12px] px-4 py-3.5 flex items-center justify-between gap-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            boxShadow: "var(--shadow-group)",
          }}
        >
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 mt-0.5 shrink-0"
              style={{ color: "var(--status-ready)" }}
              aria-hidden="true"
            />
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                100% Offline · Zero User Login · No Passwords
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)] mt-0.5">
                All accounts and timers persist locally in{" "}
                <code className="font-mono-tabular">tokentray-data.json</code>.
                No telemetry, no cloud sync.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToAccounts}
            className="apple-press px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
          >
            Done
          </button>
        </div>
      </section>
    </div>
  );
};

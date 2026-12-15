import React, { useEffect, useState } from "react";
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
import {
  getNotificationPermissionState,
  NotificationPermissionState,
  requestOsNotificationPermission,
} from "../utils/tauriBridge";
import { AppleSwitch } from "./AppleSwitch";

interface SettingsPageProps {
  settings: AppSettings;
  accounts: Account[];
  onBackToAccounts: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onReplaceAccounts: (accounts: Account[]) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
  onTestAlert: () => Promise<boolean>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  accounts,
  onBackToAccounts,
  onUpdateSettings,
  onReplaceAccounts,
  onLoadDemo,
  onClearAll,
  onTestAlert,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [permState, setPermState] = useState<NotificationPermissionState>("prompt");

  useEffect(() => {
    void getNotificationPermissionState().then(setPermState);
  }, []);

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
    const sent = await onTestAlert();
    const nextPerm = await getNotificationPermissionState();
    setPermState(nextPerm);
    showNotice(
      sent
        ? "OS & in-app test notification sent."
        : "In-app alert shown (grant OS notification permission if suppressed)."
    );
  };

  const handleRequestPermission = async () => {
    const nextPerm = await requestOsNotificationPermission();
    setPermState(nextPerm);
    showNotice(
      nextPerm === "granted"
        ? "OS notification permission granted."
        : "Enable TokenTray in System Settings → Notifications."
    );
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

      {/* Universal AI Provider Rules */}
      <section aria-label="Window tracking behavior">
        <h2 className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          Window Tracking (All AI Providers)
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
                Auto-Start Rolling &amp; Weekly Clocks on &ldquo;Use&rdquo;
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Applies uniformly to every AI provider — clicking Use starts both the session window and the weekly cycle clock, while keeping the weekly clock running even after session resets
              </div>
            </div>
            <AppleSwitch
              checked={settings.autoStartTimersOnUse}
              onChange={(checked) =>
                onUpdateSettings({ autoStartTimersOnUse: checked })
              }
              ariaLabel="Toggle auto-start timers on use"
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section aria-label="Notifications">
        <div className="px-1 pb-1.5 flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
            Notifications &amp; Sound
          </h2>
          <span
            className="text-[10.5px] font-medium px-2 py-[1px] rounded-full"
            style={{
              backgroundColor:
                permState === "granted"
                  ? "var(--status-ready-bg)"
                  : permState === "denied"
                  ? "var(--status-weekly-bg)"
                  : "var(--status-cooling-bg)",
              color:
                permState === "granted"
                  ? "var(--status-ready)"
                  : permState === "denied"
                  ? "var(--status-weekly)"
                  : "var(--status-cooling)",
            }}
          >
            {permState === "granted"
              ? "OS Alerts Allowed"
              : permState === "denied"
              ? "OS Blocked"
              : permState === "prompt"
              ? "Permission Needed"
              : "In-App Alerts Only"}
          </span>
        </div>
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
                Reset Notifications (OS + In-App)
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Alerts once per reset when a session cooldown or weekly cap reaches 100%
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
                5-Minute Pre-Reset Warning
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Get a heads-up alert 5 minutes before a locked account unlocks
              </div>
            </div>
            <AppleSwitch
              checked={settings.notifyPreReset}
              onChange={(checked) =>
                onUpdateSettings({ notifyPreReset: checked })
              }
              ariaLabel="Toggle 5 minute pre-reset warning"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Completion Chime Sound
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Play a subtle acoustic chime alongside reset banners
              </div>
            </div>
            <AppleSwitch
              checked={settings.notificationSound}
              onChange={(checked) =>
                onUpdateSettings({ notificationSound: checked })
              }
              ariaLabel="Toggle completion chime sound"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Test Desktop Notification
              </div>
              <div className="text-[11.5px] text-[var(--text-tertiary)]">
                Verify OS notification banner, in-app toast, and audio chime
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {permState === "prompt" && (
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="apple-press px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Allow OS Alerts
                </button>
              )}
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

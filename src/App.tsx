import { useEffect, useRef, useState } from "react";
import {
  Monitor,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { AccountCard } from "./components/AccountCard";
import { AddAccountModal } from "./components/AddAccountModal";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { SummaryBar } from "./components/SummaryBar";
import { useTokenTray } from "./hooks/useTokenTray";
import { Account, ThemePreference } from "./types/account";
import {
  exportAccountsToFile,
  importAccountsFromFile,
  isTauriRuntime,
} from "./utils/storage";

const THEME_CYCLE: ThemePreference[] = ["system", "light", "dark"];

export function App() {
  const {
    accounts,
    filteredAccounts,
    settings,
    isLoaded,
    nowMs,
    filter,
    setFilter,
    stats,
    addAccount,
    updateAccount,
    deleteAccount,
    toggleInUse,
    startSessionCooldown,
    startWeeklyCooldown,
    resetNow,
    replaceAllAccounts,
    loadDemoData,
    clearAllAccounts,
    updateSettings,
  } = useTokenTray();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [openPopoverAccountId, setOpenPopoverAccountId] = useState<
    string | null
  >(null);

  const isMacOS =
    typeof navigator !== "undefined" &&
    /Mac|Darwin/i.test(navigator.platform || navigator.userAgent);

  // Sync light/dark class on <html>
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const dark =
        settings.theme === "dark" ||
        (settings.theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [settings.theme]);

  const accountsRef = useRef(accounts);
  const themeRef = useRef(settings.theme);
  accountsRef.current = accounts;
  themeRef.current = settings.theme;

  // Listen for native macOS/Windows menu bar events once on mount
  useEffect(() => {
    if (!isTauriRuntime()) return;
    let active = true;
    let unlistenFns: Array<() => void> = [];

    (async () => {
      const { listen } = await import("@tauri-apps/api/event");
      const listeners = await Promise.all([
        listen("menu:add-account", () => {
          setEditingAccount(null);
          setIsAddModalOpen(true);
        }),
        listen("menu:open-settings", () => {
          setIsSettingsOpen(true);
        }),
        listen("menu:export", () => {
          void exportAccountsToFile(accountsRef.current);
        }),
        listen("menu:import", async () => {
          const imported = await importAccountsFromFile();
          if (imported) replaceAllAccounts(imported);
        }),
        listen("menu:toggle-theme", () => {
          const idx = THEME_CYCLE.indexOf(themeRef.current);
          const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
          void updateSettings({ theme: next });
        }),
      ]);
      if (!active) {
        for (const unlisten of listeners) unlisten();
        return;
      }
      unlistenFns = listeners;
    })();

    return () => {
      active = false;
      for (const unlisten of unlistenFns) unlisten();
    };
  }, [replaceAllAccounts, updateSettings]);

  const handleSaveAccount = (
    data: Omit<Account, "id">,
    existingId?: string
  ) => {
    if (existingId) {
      updateAccount(existingId, data);
    } else {
      addAccount(data);
    }
  };

  const cycleTheme = () => {
    const idx = THEME_CYCLE.indexOf(settings.theme);
    const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    void updateSettings({ theme: next });
  };

  const renderThemeIcon = () => {
    if (settings.theme === "light") return <Sun className="w-4 h-4" />;
    if (settings.theme === "dark") return <Moon className="w-4 h-4" />;
    return <Monitor className="w-4 h-4" />;
  };

  const themeTooltip =
    settings.theme === "system"
      ? "Appearance: Auto (System)"
      : settings.theme === "light"
      ? "Appearance: Light"
      : "Appearance: Dark";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-window)] text-[var(--text-primary)]">
      {/* Unified macOS-style Toolbar */}
      <header
        data-tauri-drag-region
        className={`apple-toolbar sticky top-0 z-20 h-[52px] shrink-0 flex items-center justify-between border-b border-[var(--border-hairline)] pr-4 ${
          isMacOS ? "pl-[80px]" : "pl-4"
        }`}
      >
        <div
          data-tauri-drag-region
          className="flex items-center gap-2.5 min-w-0"
        >
          <div
            className="w-6 h-6 rounded-[7px] flex items-center justify-center shrink-0 border border-[var(--border-hairline)]"
            style={{ backgroundColor: "var(--bg-surface)" }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "var(--accent)" }}
            >
              <circle cx="12" cy="12" r="8.5" />
              <polyline points="12 7.5 12 12 15 13.8" />
            </svg>
          </div>
          <div data-tauri-drag-region className="flex items-baseline gap-2">
            <h1 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              TokenTray
            </h1>
            <span className="text-[11px] text-[var(--text-tertiary)] hidden sm:inline">
              Offline AI Quota & Cooldown Tracker
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleTheme}
            title={themeTooltip}
            aria-label={themeTooltip}
            className="apple-press w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            {renderThemeIcon()}
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Settings (⌘,)"
            aria-label="Open settings"
            className="apple-press w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingAccount(null);
              setIsAddModalOpen(true);
            }}
            className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold text-white cursor-pointer ml-1"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Add Account
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-5">
        <SummaryBar
          stats={stats}
          accounts={accounts}
          filter={filter}
          onFilterChange={setFilter}
        />

        {!isLoaded ? (
          <div className="py-16 text-center text-[13px] text-[var(--text-tertiary)]">
            Loading local accounts…
          </div>
        ) : accounts.length === 0 ? (
          <div
            className="rounded-[16px] p-10 text-center max-w-[520px] mx-auto mt-6"
            style={{
              backgroundColor: "var(--bg-surface)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div
              className="w-11 h-11 rounded-[12px] mx-auto mb-3.5 flex items-center justify-center"
              style={{
                backgroundColor: "var(--accent-tint)",
                color: "var(--accent)",
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)] mb-1.5">
              Track your AI limits in one quiet place
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mb-5 leading-relaxed">
              Add your Gemini, Claude, ChatGPT / Codex, or custom AI accounts.
              TokenTray tracks 5-hour session cooldowns and weekly caps 100%
              locally — never storing passwords.
            </p>
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setEditingAccount(null);
                  setIsAddModalOpen(true);
                }}
                className="apple-press inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] text-[13px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: "var(--accent)" }}
              >
                <Plus className="w-4 h-4" />
                Add First Account
              </button>
              <button
                type="button"
                onClick={loadDemoData}
                className="apple-press inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] text-[13px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load Demo Accounts
              </button>
            </div>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div
            className="rounded-[14px] p-8 text-center mt-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <p className="text-[13px] text-[var(--text-secondary)] mb-3">
              No {filter} accounts added yet.
            </p>
            <button
              type="button"
              onClick={() => setFilter("All")}
              className="apple-press px-3 py-1.5 rounded-[8px] text-[12px] font-medium border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              Show All Accounts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-8">
            {filteredAccounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                nowMs={nowMs}
                isPopoverOpen={openPopoverAccountId === account.id}
                onTogglePopover={() =>
                  setOpenPopoverAccountId((prev) =>
                    prev === account.id ? null : account.id
                  )
                }
                onClosePopover={() => setOpenPopoverAccountId(null)}
                onToggleInUse={toggleInUse}
                onStartSessionCooldown={startSessionCooldown}
                onStartWeeklyCooldown={startWeeklyCooldown}
                onResetNow={resetNow}
                onEdit={(acc) => {
                  setEditingAccount(acc);
                  setIsAddModalOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals & Drawers */}
      {isAddModalOpen && (
        <AddAccountModal
          editingAccount={editingAccount}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingAccount(null);
          }}
          onSave={handleSaveAccount}
          onDelete={deleteAccount}
        />
      )}

      {isSettingsOpen && (
        <SettingsDrawer
          settings={settings}
          accounts={accounts}
          onClose={() => setIsSettingsOpen(false)}
          onUpdateSettings={updateSettings}
          onReplaceAccounts={replaceAllAccounts}
          onLoadDemo={loadDemoData}
          onClearAll={clearAllAccounts}
        />
      )}
    </div>
  );
}

export default App;

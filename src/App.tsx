import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Calendar,
  ChevronLeft,
  Monitor,
  Moon,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { AccountRow } from "./components/AccountRow";
import { AddAccountModal } from "./components/AddAccountModal";
import { CalendarPage } from "./components/CalendarPage";
import { SettingsPage } from "./components/SettingsPage";
import { ActivePage, Sidebar, StatusViewFilter } from "./components/Sidebar";
import { SummaryBar } from "./components/SummaryBar";
import { useTokenTray } from "./hooks/useTokenTray";
import { Account, ProviderFilter, ThemePreference } from "./types/account";
import {
  exportAccountsToFile,
  importAccountsFromFile,
  isTauriRuntime,
} from "./utils/storage";
import { deriveAccountStatus } from "./utils/time";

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
    toasts,
    dismissToast,
    addAccount,
    updateAccount,
    deleteAccount,
    toggleInUse,
    startSessionCooldown,
    startWeeklyCooldown,
    resetSessionWindow,
    resetWeeklyWindow,
    resetNow,
    replaceAllAccounts,
    loadDemoData,
    clearAllAccounts,
    updateSettings,
    sendTestAlert,
  } = useTokenTray();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState<ActivePage>("accounts");
  const [statusFilter, setStatusFilter] = useState<StatusViewFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [openPopoverAccountId, setOpenPopoverAccountId] = useState<
    string | null
  >(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const startDraggingRef = useRef<(() => Promise<void>) | null>(null);

  // Preload Tauri window drag API so dragging triggers synchronously on mousedown anywhere
  useEffect(() => {
    if (!isTauriRuntime()) return;
    let active = true;
    void import("@tauri-apps/api/window").then(({ getCurrentWindow }) => {
      if (!active) return;
      const win = getCurrentWindow();
      startDraggingRef.current = () => win.startDragging();
    });
    return () => {
      active = false;
    };
  }, []);

  const handleWindowDragMouseDown = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    if (e.button !== 0 || e.detail > 1 || !isTauriRuntime()) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (
      target.closest(
        'button, a, input, textarea, select, [role="button"], [role="tab"], [role="switch"], [role="dialog"], .no-drag, .select-text'
      )
    ) {
      return;
    }
    void startDraggingRef.current?.();
  };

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

  // Global Cmd/Ctrl+F focuses search field & Cmd/Ctrl+, opens settings page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setActivePage("accounts");
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if ((e.metaKey || e.ctrlKey) && e.key === ",") {
        e.preventDefault();
        setActivePage("settings");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
          setActivePage("settings");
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

  const visibleAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return filteredAccounts.filter((acc) => {
      if (statusFilter !== "all") {
        const st = deriveAccountStatus(acc, nowMs);
        const isAvailable = st === "ready" || st === "in_use";
        if (statusFilter === "ready" && !isAvailable) return false;
        if (statusFilter === "cooling" && isAvailable) return false;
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
  }, [filteredAccounts, statusFilter, searchQuery, nowMs]);

  const { availableAccounts, coolingAccounts } = useMemo(() => {
    const avail: Account[] = [];
    const cool: Account[] = [];
    for (const acc of visibleAccounts) {
      const st = deriveAccountStatus(acc, nowMs);
      if (st === "in_use" || st === "ready") avail.push(acc);
      else cool.push(acc);
    }
    return { availableAccounts: avail, coolingAccounts: cool };
  }, [visibleAccounts, nowMs]);

  const viewTitle = useMemo(() => {
    if (activePage === "settings") return "Settings";
    if (activePage === "calendar") return "Reset Calendar";
    if (statusFilter === "ready") return "Ready Now";
    if (statusFilter === "cooling") return "Cooling Down";
    if (filter === "All") return "All Accounts";
    return filter;
  }, [activePage, filter, statusFilter]);

  const handleSelectProvider = (nextFilter: ProviderFilter) => {
    setFilter(nextFilter);
    setActivePage("accounts");
  };

  const handleSelectStatus = (nextStatus: StatusViewFilter) => {
    setStatusFilter(nextStatus);
    setActivePage("accounts");
  };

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
    if (settings.theme === "light") return <Sun className="w-[15px] h-[15px]" />;
    if (settings.theme === "dark") return <Moon className="w-[15px] h-[15px]" />;
    return <Monitor className="w-[15px] h-[15px]" />;
  };

  const themeTooltip =
    settings.theme === "system"
      ? "Appearance: Auto (System)"
      : settings.theme === "light"
      ? "Appearance: Light"
      : "Appearance: Dark";

  return (
    <div
      onMouseDown={handleWindowDragMouseDown}
      className="h-screen flex overflow-hidden bg-[var(--bg-content)] text-[var(--text-primary)]"
    >
      {/* Native macOS Split View Sidebar */}
      {sidebarOpen && (
        <Sidebar
          accounts={accounts}
          stats={stats}
          activePage={activePage}
          providerFilter={filter}
          statusFilter={statusFilter}
          onSelectProvider={handleSelectProvider}
          onSelectStatus={handleSelectStatus}
          onOpenCalendar={() => setActivePage("calendar")}
          onOpenSettings={() => setActivePage("settings")}
          isMacOS={isMacOS}
        />
      )}

      {/* Right Main Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified macOS Toolbar */}
        <header
          data-tauri-drag-region
          className={`apple-toolbar h-[52px] shrink-0 flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pr-4 ${
            !sidebarOpen && isMacOS ? "pl-[80px]" : "pl-3.5"
          }`}
        >
          <div data-tauri-drag-region className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
              aria-label={sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
              className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            {(activePage === "settings" || activePage === "calendar") && (
              <button
                type="button"
                onClick={() => setActivePage("accounts")}
                title="Back to Accounts"
                aria-label="Back to Accounts"
                className="apple-press inline-flex items-center gap-0.5 px-1.5 py-1 rounded-[7px] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Accounts</span>
              </button>
            )}

            <h1 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] truncate">
              {viewTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            {activePage === "accounts" && (
              <div className="relative hidden sm:flex items-center">
                <Search
                  className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-2.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search accounts"
                  className="w-[168px] focus:w-[210px] transition-[width] duration-150 pl-7 pr-6 py-1 rounded-[7px] text-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] select-text"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              title={themeTooltip}
              aria-label={themeTooltip}
              className="apple-press w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              {renderThemeIcon()}
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePage((prev) =>
                  prev === "calendar" ? "accounts" : "calendar"
                )
              }
              title="Reset Calendar"
              aria-label="Open reset calendar"
              aria-pressed={activePage === "calendar"}
              className={`apple-press w-7 h-7 rounded-[7px] flex items-center justify-center cursor-pointer ${
                activePage === "calendar"
                  ? "bg-[var(--bg-sidebar-active)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              }`}
            >
              <Calendar className="w-[15px] h-[15px]" />
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePage((prev) =>
                  prev === "settings" ? "accounts" : "settings"
                )
              }
              title="Settings (⌘,)"
              aria-label="Open settings"
              aria-pressed={activePage === "settings"}
              className={`apple-press w-7 h-7 rounded-[7px] flex items-center justify-center cursor-pointer ${
                activePage === "settings"
                  ? "bg-[var(--bg-sidebar-active)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              }`}
            >
              <Settings className="w-[15px] h-[15px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingAccount(null);
                setIsAddModalOpen(true);
              }}
              className="apple-press inline-flex items-center gap-1 px-2.5 py-1 rounded-[7px] text-[12px] font-semibold text-white cursor-pointer ml-1"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add Account</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-5 py-4">
          <div className="max-w-[820px] mx-auto">
            {activePage === "settings" ? (
              <SettingsPage
                settings={settings}
                accounts={accounts}
                onBackToAccounts={() => setActivePage("accounts")}
                onUpdateSettings={updateSettings}
                onReplaceAccounts={replaceAllAccounts}
                onLoadDemo={loadDemoData}
                onClearAll={clearAllAccounts}
                onTestAlert={sendTestAlert}
              />
            ) : activePage === "calendar" ? (
              <CalendarPage
                accounts={accounts}
                nowMs={nowMs}
                onResetSessionWindow={resetSessionWindow}
                onResetWeeklyWindow={resetWeeklyWindow}
                onResetNow={resetNow}
                onEditAccount={(acc) => {
                  setEditingAccount(acc);
                  setIsAddModalOpen(true);
                }}
              />
            ) : (
              <>
                <SummaryBar stats={stats} />

                {!isLoaded ? (
                  <div className="py-16 text-center text-[13px] text-[var(--text-tertiary)]">
                    Loading local accounts…
                  </div>
                ) : accounts.length === 0 ? (
                  <div
                    className="rounded-[14px] p-9 text-center max-w-[460px] mx-auto mt-8"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      boxShadow: "var(--shadow-group)",
                    }}
                  >
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1.5">
                      Track your AI limits in one quiet place
                    </h2>
                    <p className="text-[12.5px] text-[var(--text-secondary)] mb-5 leading-relaxed">
                      Add your Gemini, Claude, ChatGPT, Cursor, Perplexity,
                      Grok, Copilot, or custom AI accounts. Timers and profile
                      hints stay 100% local — zero login, zero passwords.
                    </p>
                    <div className="flex items-center justify-center gap-2.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAccount(null);
                          setIsAddModalOpen(true);
                        }}
                        className="apple-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[12.5px] font-semibold text-white cursor-pointer"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add First Account
                      </button>
                      <button
                        type="button"
                        onClick={loadDemoData}
                        className="apple-press px-3.5 py-1.5 rounded-[8px] text-[12.5px] font-medium border border-[var(--border-strong)] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                      >
                        Load Demo Accounts
                      </button>
                    </div>
                  </div>
                ) : visibleAccounts.length === 0 ? (
                  <div
                    className="rounded-[12px] p-8 text-center mt-2"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      boxShadow: "var(--shadow-group)",
                    }}
                  >
                    <p className="text-[13px] text-[var(--text-secondary)] mb-3">
                      No accounts match your current filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter("All");
                        setStatusFilter("all");
                        setSearchQuery("");
                      }}
                      className="apple-press px-3 py-1.5 rounded-[7px] text-[12px] font-medium border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                    >
                      Show All Accounts
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5 pb-10">
                    {availableAccounts.length > 0 && (
                      <section aria-label="Available accounts">
                        <div className="px-1 pb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                          <span>Available</span>
                          <span className="tabular-nums">
                            {availableAccounts.length}
                          </span>
                        </div>
                        <div
                          role="list"
                          className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
                          style={{
                            backgroundColor: "var(--bg-surface)",
                            boxShadow: "var(--shadow-group)",
                          }}
                        >
                          {availableAccounts.map((account, idx) => (
                            <AccountRow
                              key={account.id}
                              account={account}
                              nowMs={nowMs}
                              popoverPlacement={
                                idx < 2 && availableAccounts.length > 2
                                  ? "bottom"
                                  : "top"
                              }
                              isPopoverOpen={openPopoverAccountId === account.id}
                              onTogglePopover={() =>
                                setOpenPopoverAccountId((prev) =>
                                  prev === account.id ? null : account.id
                                )
                              }
                              onClosePopover={() =>
                                setOpenPopoverAccountId(null)
                              }
                              onToggleInUse={toggleInUse}
                              onStartSessionCooldown={startSessionCooldown}
                              onStartWeeklyCooldown={startWeeklyCooldown}
                              onResetSessionWindow={resetSessionWindow}
                              onResetWeeklyWindow={resetWeeklyWindow}
                              onResetNow={resetNow}
                              onEdit={(acc) => {
                                setEditingAccount(acc);
                                setIsAddModalOpen(true);
                              }}
                            />
                          ))}
                        </div>
                      </section>
                    )}

                    {coolingAccounts.length > 0 && (
                      <section aria-label="Cooling down accounts">
                        <div className="px-1 pb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
                          <span>Cooldown</span>
                          <span className="tabular-nums">
                            {coolingAccounts.length}
                          </span>
                        </div>
                        <div
                          role="list"
                          className="rounded-[12px] divide-y divide-[var(--border-hairline)]"
                          style={{
                            backgroundColor: "var(--bg-surface)",
                            boxShadow: "var(--shadow-group)",
                          }}
                        >
                          {coolingAccounts.map((account) => (
                            <AccountRow
                              key={account.id}
                              account={account}
                              nowMs={nowMs}
                              popoverPlacement="top"
                              isPopoverOpen={openPopoverAccountId === account.id}
                              onTogglePopover={() =>
                                setOpenPopoverAccountId((prev) =>
                                  prev === account.id ? null : account.id
                                )
                              }
                              onClosePopover={() =>
                                setOpenPopoverAccountId(null)
                              }
                              onToggleInUse={toggleInUse}
                              onStartSessionCooldown={startSessionCooldown}
                              onStartWeeklyCooldown={startWeeklyCooldown}
                              onResetSessionWindow={resetSessionWindow}
                              onResetWeeklyWindow={resetWeeklyWindow}
                              onResetNow={resetNow}
                              onEdit={(acc) => {
                                setEditingAccount(acc);
                                setIsAddModalOpen(true);
                              }}
                            />
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Account Modal */}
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

      {/* In-App Alert Toast Banners (mirrors OS notifications cleanly) */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-[62px] right-4 z-[80] flex flex-col gap-2 pointer-events-none max-w-[340px]"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="apple-popover no-drag pointer-events-auto rounded-[12px] p-3 flex items-start gap-2.5 border border-[var(--border-strong)]"
            >
              <div
                className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor:
                    toast.tone === "warning"
                      ? "var(--status-cooling-bg)"
                      : "var(--status-ready-bg)",
                  color:
                    toast.tone === "warning"
                      ? "var(--status-cooling)"
                      : "var(--status-ready)",
                }}
              >
                <Bell className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold text-[var(--text-primary)] leading-tight">
                  {toast.title}
                </div>
                <div className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                  {toast.body}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="w-5 h-5 rounded-[5px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;

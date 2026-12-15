# TokenTray

**A lightweight, offline-first, cross-platform desktop utility (macOS & Windows) for tracking multiple AI subscription accounts, their usage limits, and exact cooldown reset timers.**

**No user login. No cloud sync. No passwords ever stored.** Everything lives locally in a clean JSON file on your machine.

---

## Why TokenTray?

If you juggle multiple AI plans—such as Gemini AI Pro/Free accounts, Claude Pro/Max, ChatGPT / Codex, Cursor, Perplexity, Grok, GitHub Copilot, DeepSeek, Windsurf, or custom API tools—hitting a 5-hour rolling window or multi-day/hour weekly cap forces you to guess when each account unlocks. TokenTray sits quietly in your macOS Menu Bar or Windows System Tray, counts down every active cooldown with `tabular-nums` precision, and sends a native OS notification the moment an account becomes **Ready** again.

## Highlights

- **10 Built-In AI Providers & 29 Plan Tiers:** Presets and custom vector logos for **Gemini**, **Claude**, **ChatGPT / Codex**, **Cursor**, **Perplexity**, **Grok**, **GitHub Copilot**, **DeepSeek**, **Windsurf**, and **Custom** — with manual hour/minute and day/hour editing.
- **Zero Login & 100% Offline:** No sign-up, no account sync, no telemetry, and **never stores passwords**. All data is persisted locally in `tokentray-data.json`.
- **Native System Tray / macOS Menu Bar:** Live quick-status menu showing how many accounts are Ready, Cooling Down / Weekly Cap counts, and the shortest upcoming reset timer.
- **Native OS Notifications:** Alerts once per reset the second a cooled-down account becomes available again.
- **Pitch-Black OLED & Crisp Light Modes:** Spacious Two-Tier Dual-Limit cards (`#000000` Pitch-Black dark theme by default + Light Mode), crisp 1px borders, seamless window dragging, Reset Calendar view, and status indicators:
  - **Green** — Ready
  - **Blue** — In Use
  - **Amber** — Cooling Down (Session limit)
  - **Red** — Weekly / Long Cap Hit
- **Smart Auto-Sorting:** `In Use` → `Ready` → `Cooling Down` (soonest reset first) → `Weekly / Long Cap Hit`.
- **One-Click "Limit Hit" Popover:** Switch between **Session** and **Weekly / Long**, or type natural reset expressions like `"4:30 PM"`, `"2h 15m"`, `"2d 14h"`, or pick an exact date/time.
- **Quick Switching & Backup:** Prominent browser/CLI `profileHint` badges (`Arc Work`, `Chrome Profile 3`, `CLI`), 1-click email/label copy, JSON export/import, and 1-click Demo Accounts so you can test immediately.

---

## Download & Install

Grab the latest installers for macOS (`.dmg`) and Windows (`.msi` / `.exe`) from [**GitHub Releases**](https://github.com/aksharsakhi/TokenTray/releases/latest) or visit the [**TokenTray Website**](https://aksharsakhi.github.io/TokenTray/).

- **macOS:** Download the `.dmg` installer, open it, and drag **TokenTray.app** to **Applications**.
- **Windows:** Download and run the `.msi` or `-setup.exe` installer.

---

## Tech Stack

- **Desktop Runtime:** Tauri v2 (Rust)
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Plugins:** `@tauri-apps/plugin-store`, `@tauri-apps/plugin-notification`, `@tauri-apps/plugin-fs`, `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-autostart`

---

## Development & Building from Source

### Prerequisites
- Node.js 20+
- Rust (`rustup` stable toolchain)
- macOS: Xcode Command Line Tools (`xcode-select --install`)
- Windows: Microsoft C++ Build Tools & WebView2

### Commands

```bash
# 1. Install frontend dependencies
npm install

# 2. Run tests & static checks
npm test
npm run typecheck
cd src-tauri && cargo test && cargo clippy --all-targets -- -D warnings && cd ..

# 3. Launch in desktop dev mode
npm run tauri dev

# 4. Build native installers (.dmg/.app on macOS, .msi/.exe on Windows)
npm run tauri build
```

> **Note (macOS Homebrew `rustup`):** If `cargo` isn't on your default `PATH`, prepend:
> `export PATH="/opt/homebrew/opt/rustup/bin:$HOME/.cargo/bin:$PATH"`

---

## License

[MIT](LICENSE)

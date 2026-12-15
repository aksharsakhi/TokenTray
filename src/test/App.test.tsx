import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "../App";

describe("TokenTray App integration", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("loads demo accounts, filters by provider, triggers Limit Hit & Reset Now, edits/deletes, and toggles theme", async () => {
    render(<App />);

    // 1. Empty state -> Load Demo Accounts (9 presets)
    const demoBtn = await screen.findByRole("button", {
      name: /Load Demo Accounts/i,
    });
    fireEvent.click(demoBtn);

    expect(await screen.findByText("akshar.work@gmail.com")).toBeInTheDocument();
    expect(screen.getAllByText("claude.studio@icloud.com").length).toBeGreaterThan(0);

    // 2. Filter to Claude only
    const claudeTab = screen.getByRole("tab", { name: /Claude/i });
    fireEvent.click(claudeTab);
    expect(screen.queryByText("akshar.work@gmail.com")).not.toBeInTheDocument();
    expect(screen.getAllByText("claude.studio@icloud.com").length).toBeGreaterThan(0);

    // 3. Verify dual limits (both 5h Limit and 7d Weekly) are visible on Claude Pro, then Reset
    expect(screen.getByText(/5h Limit/i)).toBeInTheDocument();
    expect(screen.getByText(/7d Weekly/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Reset Now/i }));
    expect(screen.getByRole("button", { name: /Limit Hit/i })).toBeInTheDocument();

    // 4. Trigger Limit Hit popover with flexible text input ("2h 15m")
    fireEvent.click(screen.getByRole("button", { name: /Limit Hit/i }));
    const quickInput = await screen.findByPlaceholderText(/4:30 PM or 2h 15m/i);
    fireEvent.change(quickInput, { target: { value: "2h 15m" } });
    fireEvent.submit(quickInput.closest("form")!);
    expect(screen.getByRole("button", { name: /Reset Now/i })).toBeInTheDocument();

    // 4b. Open Calendar Page and verify scheduled reset appears
    fireEvent.click(screen.getByRole("button", { name: /Open reset calendar/i }));
    expect(await screen.findByRole("region", { name: /Reset Calendar/i })).toBeInTheDocument();
    expect(screen.getByText(/All Upcoming Resets/i)).toBeInTheDocument();

    // 5. Switch back to All, test search filter, and add a Custom account with manual cooling period
    fireEvent.click(screen.getByRole("tab", { name: /All/i }));

    const searchBox = screen.getByLabelText(/Search accounts/i);
    fireEvent.change(searchBox, { target: { value: "outlook" } });
    expect(screen.getByText("akshar.dev@outlook.com")).toBeInTheDocument();
    expect(screen.queryByText("akshar.work@gmail.com")).not.toBeInTheDocument();
    fireEvent.change(searchBox, { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: /Add Account/i }));

    const dialog = await screen.findByRole("dialog", { name: /Add AI Account/i });
    fireEvent.click(within(dialog).getByRole("button", { name: /^Cursor$/i }));
    const labelInput = within(dialog).getByLabelText(/Account Label or Email/i);
    fireEvent.change(labelInput, { target: { value: "Cursor Pro #1" } });

    const hoursInput = within(dialog).getByLabelText(/Session cooldown hours/i);
    const minsInput = within(dialog).getByLabelText(/Session cooldown minutes/i);
    fireEvent.change(hoursInput, { target: { value: "3" } });
    fireEvent.change(minsInput, { target: { value: "30" } });

    const weeklyDaysInput = within(dialog).getByLabelText(/Weekly cap days/i);
    const weeklyHoursInput = within(dialog).getByLabelText(/Weekly cap hours/i);
    fireEvent.change(weeklyDaysInput, { target: { value: "2" } });
    fireEvent.change(weeklyHoursInput, { target: { value: "14" } });

    fireEvent.submit(labelInput.closest("form")!);

    await waitFor(() => {
      const cursorRow = screen.getByRole("listitem", {
        name: /Cursor Pro #1/i,
      });
      expect(cursorRow).toBeInTheDocument();
      expect(within(cursorRow).getByText(/2d 14h Weekly/i)).toBeInTheDocument();
    });

    // 6. Edit & verify manual cooling period persisted, then delete the account
    fireEvent.click(screen.getByRole("button", { name: /Edit Cursor Pro #1/i }));
    const editDialog = await screen.findByRole("dialog", { name: /Edit Account/i });
    expect(within(editDialog).getByLabelText(/Session cooldown hours/i)).toHaveValue(3);
    expect(within(editDialog).getByLabelText(/Session cooldown minutes/i)).toHaveValue(30);
    expect(within(editDialog).getByLabelText(/Weekly cap days/i)).toHaveValue(2);
    expect(within(editDialog).getByLabelText(/Weekly cap hours/i)).toHaveValue(14);
    fireEvent.click(within(editDialog).getByRole("button", { name: /Delete/i }));
    fireEvent.click(within(editDialog).getByRole("button", { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText("Cursor Pro #1")).not.toBeInTheDocument();
    });

    // 7. Open Settings Page, toggle Light & Dark theme, and Clear All Accounts
    fireEvent.click(screen.getByRole("button", { name: /Open settings/i }));
    const settingsRegion = await screen.findByRole("region", { name: /TokenTray Settings/i });
    fireEvent.click(within(settingsRegion).getByRole("button", { name: /^Light$/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    fireEvent.click(within(settingsRegion).getByRole("button", { name: /^Dark$/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    fireEvent.click(within(settingsRegion).getByRole("button", { name: /Clear All Accounts/i }));
    fireEvent.click(within(settingsRegion).getByRole("button", { name: /Confirm Clear/i }));
    fireEvent.click(within(settingsRegion).getByRole("button", { name: /^Done$/i }));

    expect(
      await screen.findByText(/Track your AI limits in one quiet place/i)
    ).toBeInTheDocument();
  });

  it("starts both session & weekly clocks on Use and resets each independently", async () => {
    render(<App />);

    // Add a fresh Gemini account with 5h session & 6d 18h weekly window
    fireEvent.click(await screen.findByRole("button", { name: /Add First Account/i }));
    const dialog = await screen.findByRole("dialog", { name: /Add AI Account/i });
    const labelInput = within(dialog).getByLabelText(/Account Label or Email/i);
    fireEvent.change(labelInput, { target: { value: "gemini.fresh@gmail.com" } });
    fireEvent.change(within(dialog).getByLabelText(/Weekly cap days/i), {
      target: { value: "6" },
    });
    fireEvent.change(within(dialog).getByLabelText(/Weekly cap hours/i), {
      target: { value: "18" },
    });
    fireEvent.submit(labelInput.closest("form")!);

    const row = await screen.findByRole("listitem", {
      name: /gemini\.fresh@gmail\.com/i,
    });
    expect(within(row).getByText(/Full · Ready/i)).toBeInTheDocument();
    expect(within(row).getByText(/100% Full/i)).toBeInTheDocument();

    // 1. Clicking Use starts BOTH 5h rolling and 6d 18h weekly clocks while staying In Use
    fireEvent.click(within(row).getByRole("button", { name: /^Use$/i }));
    expect(within(row).getByText(/^Running$/i)).toBeInTheDocument();
    expect(within(row).getByText(/^Cycle On$/i)).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: /^In Use$/i })).toBeInTheDocument();

    // 2. Opening Limit Hit renders portal dialog safely in document.body & sets session cooldown
    fireEvent.click(within(row).getByRole("button", { name: /Limit Hit/i }));
    const pop = await screen.findByRole("dialog", {
      name: /Set limit cooldown for gemini\.fresh@gmail\.com/i,
    });
    fireEvent.click(within(pop).getByRole("button", { name: /Start 5h cooldown/i }));

    // Account moved from Available section to Cooldown section -> re-query row
    const coolingRow = await screen.findByRole("listitem", {
      name: /gemini\.fresh@gmail\.com/i,
    });
    expect(within(coolingRow).getByText(/^Cooldown$/i)).toBeInTheDocument();
    expect(within(coolingRow).getByText(/^Cycle On$/i)).toBeInTheDocument();

    // 3. Separate Reset switch on Session clears Session ONLY — Weekly keeps running!
    fireEvent.click(within(coolingRow).getByRole("button", { name: /Reset session limit/i }));
    const resumedRow = await screen.findByRole("listitem", {
      name: /gemini\.fresh@gmail\.com/i,
    });
    expect(within(resumedRow).getByText(/Full · Ready/i)).toBeInTheDocument();
    expect(within(resumedRow).getByText(/^Cycle On$/i)).toBeInTheDocument();

    // 4. Separate Reset switch on Weekly resets Weekly back to 100% Full
    fireEvent.click(within(resumedRow).getByRole("button", { name: /Reset weekly limit/i }));
    expect(within(resumedRow).getByText(/100% Full/i)).toBeInTheDocument();
  });
});

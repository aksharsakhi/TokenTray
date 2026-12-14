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
    expect(screen.getByText("claude.studio@icloud.com")).toBeInTheDocument();

    // 2. Filter to Claude only
    const claudeTab = screen.getByRole("tab", { name: /Claude/i });
    fireEvent.click(claudeTab);
    expect(screen.queryByText("akshar.work@gmail.com")).not.toBeInTheDocument();
    expect(screen.getByText("claude.studio@icloud.com")).toBeInTheDocument();

    // 3. Reset Claude Pro now -> flips from Cooling Down to Ready
    fireEvent.click(screen.getByRole("button", { name: /Reset Now/i }));
    expect(screen.getByRole("button", { name: /Limit Hit/i })).toBeInTheDocument();

    // 4. Trigger Limit Hit popover with flexible text input ("2h 15m")
    fireEvent.click(screen.getByRole("button", { name: /Limit Hit/i }));
    const quickInput = await screen.findByPlaceholderText(/4:30 PM or 2h 15m/i);
    fireEvent.change(quickInput, { target: { value: "2h 15m" } });
    fireEvent.submit(quickInput.closest("form")!);
    expect(screen.getByRole("button", { name: /Reset Now/i })).toBeInTheDocument();

    // 5. Switch back to All, test search filter, and add a Custom account via modal
    fireEvent.click(screen.getByRole("tab", { name: /All/i }));

    const searchBox = screen.getByLabelText(/Search accounts/i);
    fireEvent.change(searchBox, { target: { value: "outlook" } });
    expect(screen.getByText("akshar.dev@outlook.com")).toBeInTheDocument();
    expect(screen.queryByText("akshar.work@gmail.com")).not.toBeInTheDocument();
    fireEvent.change(searchBox, { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: /Add Account/i }));

    const dialog = await screen.findByRole("dialog", { name: /Add AI Account/i });
    const labelInput = within(dialog).getByLabelText(/Account Label or Email/i);
    fireEvent.change(labelInput, { target: { value: "Cursor Pro #1" } });
    fireEvent.submit(labelInput.closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("Cursor Pro #1")).toBeInTheDocument();
    });

    // 6. Edit & delete the newly added account
    fireEvent.click(screen.getByRole("button", { name: /Edit Cursor Pro #1/i }));
    const editDialog = await screen.findByRole("dialog", { name: /Edit Account/i });
    fireEvent.click(within(editDialog).getByRole("button", { name: /Delete/i }));
    fireEvent.click(within(editDialog).getByRole("button", { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText("Cursor Pro #1")).not.toBeInTheDocument();
    });

    // 7. Open Settings, toggle Dark theme, and Clear All Accounts
    fireEvent.click(screen.getByRole("button", { name: /Open settings/i }));
    const settingsDialog = await screen.findByRole("dialog", { name: /TokenTray Settings/i });
    fireEvent.click(within(settingsDialog).getByRole("button", { name: /^Dark$/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    fireEvent.click(within(settingsDialog).getByRole("button", { name: /Clear All Accounts/i }));
    fireEvent.click(within(settingsDialog).getByRole("button", { name: /Confirm Clear/i }));
    fireEvent.click(within(settingsDialog).getByRole("button", { name: /Close settings/i }));

    expect(
      await screen.findByText(/Track your AI limits in one quiet place/i)
    ).toBeInTheDocument();
  });
});

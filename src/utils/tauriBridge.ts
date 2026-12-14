import { isTauriRuntime } from "./storage";

export interface TrayStatusPayload {
  readyCount: number;
  inUseCount: number;
  coolingCount: number;
  weeklyCapCount: number;
  nextResetText: string | null;
}

export async function sendResetNotification(
  title: string,
  body: string
): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const {
        isPermissionGranted,
        requestPermission,
        sendNotification,
      } = await import("@tauri-apps/plugin-notification");
      let granted = await isPermissionGranted();
      if (!granted) {
        const perm = await requestPermission();
        granted = perm === "granted";
      }
      if (granted) {
        sendNotification({ title, body });
      }
      return;
    } catch (err) {
      console.warn("Notification plugin error:", err);
    }
  }

  if (typeof Notification !== "undefined") {
    try {
      if (Notification.permission === "granted") {
        new Notification(title, { body });
      } else if (Notification.permission !== "denied") {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          new Notification(title, { body });
        }
      }
    } catch {
      // Ignore browser notification errors
    }
  }
}

export async function syncTrayStatus(payload: TrayStatusPayload): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("update_tray_status", { payload });
  } catch (err) {
    console.warn("Failed to update tray status:", err);
  }
}

export async function setLaunchAtStartup(enabled: boolean): Promise<boolean> {
  if (!isTauriRuntime()) return enabled;
  try {
    const { enable, disable, isEnabled } = await import(
      "@tauri-apps/plugin-autostart"
    );
    if (enabled) {
      await enable();
    } else {
      await disable();
    }
    return await isEnabled();
  } catch (err) {
    console.warn("Autostart error:", err);
    return enabled;
  }
}

export async function getLaunchAtStartup(): Promise<boolean | null> {
  if (!isTauriRuntime()) return null;
  try {
    const { isEnabled } = await import("@tauri-apps/plugin-autostart");
    return await isEnabled();
  } catch {
    return null;
  }
}

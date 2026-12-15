import { isTauriRuntime } from "./storage";

export interface TrayStatusPayload {
  readyCount: number;
  inUseCount: number;
  coolingCount: number;
  weeklyCapCount: number;
  nextResetText: string | null;
}

export type NotificationPermissionState = "granted" | "denied" | "prompt" | "unsupported";

export async function getNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (isTauriRuntime()) {
    try {
      const { isPermissionGranted } = await import("@tauri-apps/plugin-notification");
      const granted = await isPermissionGranted();
      return granted ? "granted" : "prompt";
    } catch {
      return "unsupported";
    }
  }
  if (typeof Notification !== "undefined") {
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";
    return "prompt";
  }
  return "unsupported";
}

export async function requestOsNotificationPermission(): Promise<NotificationPermissionState> {
  if (isTauriRuntime()) {
    try {
      const { isPermissionGranted, requestPermission } = await import(
        "@tauri-apps/plugin-notification"
      );
      if (await isPermissionGranted()) return "granted";
      const perm = await requestPermission();
      return perm === "granted" ? "granted" : perm === "denied" ? "denied" : "prompt";
    } catch {
      return "unsupported";
    }
  }
  if (typeof Notification !== "undefined") {
    try {
      const perm = await Notification.requestPermission();
      return perm === "granted" ? "granted" : perm === "denied" ? "denied" : "prompt";
    } catch {
      return "unsupported";
    }
  }
  return "unsupported";
}

export function playResetChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, dur: number, gainVal: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    // Subtle crisp two-note Glass-style chime (C6 -> E6)
    playTone(1046.5, now, 0.16, 0.045);
    playTone(1318.5, now + 0.09, 0.24, 0.045);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Ignore audio context restrictions in headless environments
  }
}

export async function sendResetNotification(
  title: string,
  body: string,
  options?: { sound?: boolean }
): Promise<boolean> {
  if (options?.sound) {
    playResetChime();
  }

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
        sendNotification({
          title,
          body,
          ...(options?.sound ? { sound: "default" } : {}),
        });
        return true;
      }
      return false;
    } catch (err) {
      console.warn("Notification plugin error:", err);
      return false;
    }
  }

  if (typeof Notification !== "undefined") {
    try {
      if (Notification.permission === "granted") {
        new Notification(title, { body });
        return true;
      }
      if (Notification.permission !== "denied") {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          new Notification(title, { body });
          return true;
        }
      }
    } catch {
      // Ignore browser notification errors
    }
  }
  return false;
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

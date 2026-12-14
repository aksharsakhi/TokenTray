use serde::Deserialize;
use tauri::{
    image::Image,
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, Runtime, WindowEvent,
};
use tauri_plugin_autostart::MacosLauncher;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrayStatusPayload {
    ready_count: usize,
    in_use_count: usize,
    cooling_count: usize,
    weekly_cap_count: usize,
    next_reset_text: Option<String>,
}

struct TrayMenuState<R: Runtime> {
    ready_item: MenuItem<R>,
    cooling_item: MenuItem<R>,
    next_reset_item: MenuItem<R>,
}

fn show_main_window<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn format_tray_summary(payload: &TrayStatusPayload) -> (String, String, String, String) {
    let ready_word = if payload.ready_count == 1 {
        "account"
    } else {
        "accounts"
    };
    let ready_text = if payload.in_use_count > 0 {
        format!(
            "Ready: {} {} ({} in use)",
            payload.ready_count, ready_word, payload.in_use_count
        )
    } else {
        format!("Ready: {} {}", payload.ready_count, ready_word)
    };

    let cooling_text = if payload.weekly_cap_count > 0 {
        format!(
            "Cooling Down: {} · Weekly Cap: {}",
            payload.cooling_count, payload.weekly_cap_count
        )
    } else {
        format!("Cooling Down: {}", payload.cooling_count)
    };

    let next_text = match &payload.next_reset_text {
        Some(text) => format!("Next Reset: {}", text),
        None => "Next Reset: None pending".to_string(),
    };

    let tooltip = match &payload.next_reset_text {
        Some(next) => format!(
            "TokenTray — {} Ready · Next: {}",
            payload.ready_count, next
        ),
        None => format!("TokenTray — {} Ready", payload.ready_count),
    };

    (ready_text, cooling_text, next_text, tooltip)
}

#[tauri::command]
fn update_tray_status(
    app: AppHandle,
    state: tauri::State<'_, TrayMenuState<tauri::Wry>>,
    payload: TrayStatusPayload,
) -> Result<(), String> {
    let (ready_text, cooling_text, next_text, tooltip) = format_tray_summary(&payload);
    state
        .ready_item
        .set_text(&ready_text)
        .map_err(|e| e.to_string())?;

    state
        .cooling_item
        .set_text(&cooling_text)
        .map_err(|e| e.to_string())?;

    state
        .next_reset_item
        .set_text(&next_text)
        .map_err(|e| e.to_string())?;

    if let Some(tray) = app.tray_by_id("tokentray-main") {
        let _ = tray.set_tooltip(Some(tooltip));

        #[cfg(target_os = "macos")]
        {
            let title = format!(" {}", payload.ready_count);
            let _ = tray.set_title(Some(title));
        }
    }

    Ok(())
}

fn build_app_menu<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    let about_item = PredefinedMenuItem::about(app, Some("About TokenTray"), None)?;
    let settings_item =
        MenuItem::with_id(app, "menu-settings", "Settings…", true, Some("CmdOrCtrl+,"))?;
    let hide_item = PredefinedMenuItem::hide(app, Some("Hide TokenTray"))?;
    let hide_others_item = PredefinedMenuItem::hide_others(app, Some("Hide Others"))?;
    let show_all_item = PredefinedMenuItem::show_all(app, Some("Show All"))?;
    let quit_item = PredefinedMenuItem::quit(app, Some("Quit TokenTray"))?;

    let app_submenu = Submenu::with_items(
        app,
        "TokenTray",
        true,
        &[
            &about_item,
            &PredefinedMenuItem::separator(app)?,
            &settings_item,
            &PredefinedMenuItem::separator(app)?,
            &hide_item,
            &hide_others_item,
            &show_all_item,
            &PredefinedMenuItem::separator(app)?,
            &quit_item,
        ],
    )?;

    let add_account_item =
        MenuItem::with_id(app, "menu-add-account", "Add Account…", true, Some("CmdOrCtrl+N"))?;
    let export_item =
        MenuItem::with_id(app, "menu-export", "Export Backup…", true, Some("CmdOrCtrl+E"))?;
    let import_item =
        MenuItem::with_id(app, "menu-import", "Import Backup…", true, Some("CmdOrCtrl+I"))?;
    let close_window_item = PredefinedMenuItem::close_window(app, Some("Close Window"))?;

    let file_submenu = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &add_account_item,
            &PredefinedMenuItem::separator(app)?,
            &export_item,
            &import_item,
            &PredefinedMenuItem::separator(app)?,
            &close_window_item,
        ],
    )?;

    let edit_submenu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &PredefinedMenuItem::undo(app, None)?,
            &PredefinedMenuItem::redo(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, None)?,
            &PredefinedMenuItem::copy(app, None)?,
            &PredefinedMenuItem::paste(app, None)?,
            &PredefinedMenuItem::select_all(app, None)?,
        ],
    )?;

    let toggle_theme_item = MenuItem::with_id(
        app,
        "menu-toggle-theme",
        "Cycle Appearance",
        true,
        Some("CmdOrCtrl+Shift+T"),
    )?;
    let view_submenu = Submenu::with_items(
        app,
        "View",
        true,
        &[
            &toggle_theme_item,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::fullscreen(app, None)?,
        ],
    )?;

    let window_submenu = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &PredefinedMenuItem::minimize(app, None)?,
            &PredefinedMenuItem::maximize(app, None)?,
        ],
    )?;

    Menu::with_items(
        app,
        &[
            &app_submenu,
            &file_submenu,
            &edit_submenu,
            &view_submenu,
            &window_submenu,
        ],
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .invoke_handler(tauri::generate_handler![update_tray_status])
        .setup(|app| {
            let app_handle = app.handle();

            // Set native application menu
            if let Ok(app_menu) = build_app_menu(app_handle) {
                let _ = app.set_menu(app_menu);
            }

            // Build system tray / macOS menu bar quick-status menu
            let ready_item =
                MenuItem::with_id(app_handle, "tray-ready", "Ready: 0 accounts", false, None::<&str>)?;
            let cooling_item =
                MenuItem::with_id(app_handle, "tray-cooling", "Cooling Down: 0", false, None::<&str>)?;
            let next_reset_item = MenuItem::with_id(
                app_handle,
                "tray-next-reset",
                "Next Reset: None pending",
                false,
                None::<&str>,
            )?;
            let open_item =
                MenuItem::with_id(app_handle, "tray-open", "Open TokenTray", true, None::<&str>)?;
            let add_item =
                MenuItem::with_id(app_handle, "tray-add", "Add Account…", true, None::<&str>)?;
            let quit_item =
                MenuItem::with_id(app_handle, "tray-quit", "Quit TokenTray", true, None::<&str>)?;

            let tray_menu = Menu::with_items(
                app_handle,
                &[
                    &ready_item,
                    &cooling_item,
                    &next_reset_item,
                    &PredefinedMenuItem::separator(app_handle)?,
                    &open_item,
                    &add_item,
                    &PredefinedMenuItem::separator(app_handle)?,
                    &quit_item,
                ],
            )?;

            app.manage(TrayMenuState {
                ready_item,
                cooling_item,
                next_reset_item,
            });

            let tray_icon = Image::from_bytes(include_bytes!("../icons/tray-icon.png"))
                .unwrap_or_else(|_| app.default_window_icon().expect("missing app icon").clone());

            let tray_builder = TrayIconBuilder::with_id("tokentray-main");

            #[cfg(target_os = "macos")]
            let tray_builder = tray_builder.icon_templated(tray_icon);
            #[cfg(not(target_os = "macos"))]
            let tray_builder = tray_builder.icon(tray_icon);

            let tray_builder = tray_builder
                .menu(&tray_menu)
                .tooltip("TokenTray — AI Usage & Cooldown Tracker")
                .show_menu_on_left_click(true)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "tray-open" => show_main_window(app),
                    "tray-add" => {
                        show_main_window(app);
                        let _ = app.emit("menu:add-account", ());
                    }
                    "tray-quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        #[cfg(not(target_os = "macos"))]
                        show_main_window(tray.app_handle());
                        let _ = tray;
                    }
                });

            let _tray = tray_builder.build(app)?;

            app.on_menu_event(|app, event| match event.id().as_ref() {
                "menu-settings" => {
                    show_main_window(app);
                    let _ = app.emit("menu:open-settings", ());
                }
                "menu-add-account" => {
                    show_main_window(app);
                    let _ = app.emit("menu:add-account", ());
                }
                "menu-export" => {
                    show_main_window(app);
                    let _ = app.emit("menu:export", ());
                }
                "menu-import" => {
                    show_main_window(app);
                    let _ = app.emit("menu:import", ());
                }
                "menu-toggle-theme" => {
                    let _ = app.emit("menu:toggle-theme", ());
                }
                _ => {}
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            // Keep timers and tray alive when the main window is closed
            if let WindowEvent::CloseRequested { api, .. } = event {
                let _ = window.hide();
                api.prevent_close();
            }
        });

    let app = builder
        .build(tauri::generate_context!())
        .expect("error while building TokenTray");

    app.run(|app_handle, event| {
        #[cfg(target_os = "macos")]
        if let tauri::RunEvent::Reopen {
            has_visible_windows,
            ..
        } = event
        {
            if !has_visible_windows {
                show_main_window(app_handle);
            }
        }
        #[cfg(not(target_os = "macos"))]
        let _ = (app_handle, event);
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn formats_tray_summary_with_singular_and_next_reset() {
        let payload = TrayStatusPayload {
            ready_count: 1,
            in_use_count: 1,
            cooling_count: 2,
            weekly_cap_count: 1,
            next_reset_text: Some("Gemini Pro #3 in 24m 10s".to_string()),
        };

        let (ready, cooling, next, tooltip) = format_tray_summary(&payload);
        assert_eq!(ready, "Ready: 1 account (1 in use)");
        assert_eq!(cooling, "Cooling Down: 2 · Weekly Cap: 1");
        assert_eq!(next, "Next Reset: Gemini Pro #3 in 24m 10s");
        assert_eq!(
            tooltip,
            "TokenTray — 1 Ready · Next: Gemini Pro #3 in 24m 10s"
        );
    }

    #[test]
    fn deserializes_camel_case_tray_payload() {
        let json = r#"{
            "readyCount": 5,
            "inUseCount": 0,
            "coolingCount": 3,
            "weeklyCapCount": 0,
            "nextResetText": null
        }"#;
        let payload: TrayStatusPayload = serde_json::from_str(json).expect("valid payload");
        let (ready, cooling, next, tooltip) = format_tray_summary(&payload);
        assert_eq!(ready, "Ready: 5 accounts");
        assert_eq!(cooling, "Cooling Down: 3");
        assert_eq!(next, "Next Reset: None pending");
        assert_eq!(tooltip, "TokenTray — 5 Ready");
    }
}

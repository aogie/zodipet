#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(target_os = "macos")]
#[path = "macos.rs"]
mod platform;
#[cfg(windows)]
#[path = "windows.rs"]
mod platform;

use serde::Serialize;
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::menu::{CheckMenuItem, IsMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::TrayIconBuilder;
use tauri::{
    AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, PhysicalPosition, PhysicalSize,
    RunEvent, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder, Wry,
};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

const TICK: Duration = Duration::from_millis(8);
const CALM_TICK: Duration = Duration::from_millis(16);
const MOVES_EVERY: Duration = Duration::from_millis(15);
const CALM_MOVES_EVERY: Duration = Duration::from_millis(32);
const SURFACES_EVERY: Duration = Duration::from_millis(33);
const CALM_SURFACES_EVERY: Duration = Duration::from_millis(150);
const CALM_AFTER: Duration = Duration::from_secs(1);
const CALM_WORK_EVERY: Duration = Duration::from_millis(500);
const SCREENS_EVERY: Duration = Duration::from_secs(2);
const EDGE: f64 = 60.0;
const GLIDE: f64 = 4.0;

const KINDS: [(&str, &str); 3] = [
    ("follow", "{Name} chạy theo"),
    ("swap", "{Name} thay con trỏ"),
    ("home", "Nuôi {name}"),
];
const DEFAULT_NAME: &str = "Dê";
const MOODS: [(&str, &str); 4] = [
    ("happy", "Vui vẻ"),
    ("tired", "Buồn ngủ"),
    ("angry", "Dỗi xíu"),
    ("sick", "Ốm nhẹ"),
];
const SIZES: [(&str, &str, f64); 4] = [
    ("0.6", "Nhỏ", 0.6),
    ("0.8", "Vừa", 0.8),
    ("1.15", "Lớn", 1.15),
    ("1.6", "Rất lớn", 1.6),
];

#[derive(Clone, Copy, PartialEq)]
pub struct Area {
    pub left: f64,
    pub top: f64,
    pub right: f64,
    pub bottom: f64,
}

impl Area {
    fn contains(&self, x: f64, y: f64) -> bool {
        x >= self.left && x < self.right && y >= self.top && y < self.bottom
    }
}

#[derive(Clone, Copy, PartialEq)]
struct Display {
    bounds: Area,
    work: Area,
    unit: f64,
}

#[derive(Clone, Serialize, PartialEq)]
struct Mouse {
    x: f64,
    y: f64,
    left: bool,
    right: bool,
}

#[derive(Clone, Serialize)]
struct Screen {
    l: f64,
    r: f64,
    b: f64,
    moved: bool,
}

#[derive(Clone, Serialize, PartialEq)]
struct Surface {
    id: String,
    l: f64,
    r: f64,
    t: f64,
}

#[derive(Default)]
struct Shared {
    kind: String,
    name: String,
    picking: bool,
    hidden: bool,
    ready: bool,
    cursor_hidden: bool,
}

struct Tray {
    kinds: Vec<CheckMenuItem<Wry>>,
    moods: Vec<CheckMenuItem<Wry>>,
    auto: CheckMenuItem<Wry>,
    sizes: Vec<CheckMenuItem<Wry>>,
    startup: CheckMenuItem<Wry>,
    visible: MenuItem<Wry>,
    size_menu: Submenu<Wry>,
}

fn named(text: &str, name: &str) -> String {
    text.replace("{Name}", name).replace("{name}", &name.to_lowercase())
}

fn visible_text(hidden: bool, name: &str) -> String {
    named(if hidden { "Hiện {name}" } else { "Ẩn {name}" }, name)
}

fn sync_cursor(app: &AppHandle) -> tauri::Result<()> {
    let handle = app.clone();
    app.run_on_main_thread(move || {
        let state = handle.state::<Mutex<Shared>>();
        let mut shared = state.lock().unwrap();
        let hide = shared.kind == "swap" && !shared.hidden && !shared.picking;
        if hide != shared.cursor_hidden {
            shared.cursor_hidden = hide;
            if hide {
                platform::hide_cursor();
            } else {
                platform::show_cursor();
            }
        }
    })
}

#[tauri::command]
fn state_changed(
    app: AppHandle,
    shared: State<Mutex<Shared>>,
    tray: State<Tray>,
    kind: String,
    mood: String,
    size: f64,
    name: String,
    picking: bool,
) -> tauri::Result<()> {
    for (item, (_, label)) in tray.kinds.iter().zip(KINDS) {
        item.set_checked(item.id().as_ref() == format!("kind:{kind}"))?;
        item.set_text(named(label, &name))?;
    }
    tray.size_menu.set_text(named("Cỡ {name}", &name))?;
    for item in &tray.moods {
        item.set_checked(item.id().as_ref() == format!("mood:{mood}"))?;
    }
    tray.auto.set_checked(mood == "auto")?;
    for item in &tray.sizes {
        item.set_checked(item.id().as_ref() == format!("size:{size}"))?;
    }
    let hidden = {
        let mut shared = shared.lock().unwrap();
        shared.kind = kind;
        shared.name = name.clone();
        shared.picking = picking;
        shared.ready = true;
        shared.hidden
    };
    tray.visible.set_text(visible_text(hidden, &name))?;
    sync_cursor(&app)
}

#[tauri::command]
fn startup(app: AppHandle, on: Option<bool>) -> tauri::Result<bool> {
    if let Some(on) = on {
        set_startup(&app, on)?;
    }
    Ok(startup_enabled(&app))
}

#[tauri::command]
fn set_interactive(window: WebviewWindow, on: bool) -> tauri::Result<()> {
    window.set_ignore_cursor_events(!on)
}

fn displays(app: &AppHandle) -> tauri::Result<Vec<Display>> {
    let primary = app.primary_monitor()?;
    let mut list: Vec<Display> = Vec::new();
    for monitor in app.available_monitors()? {
        let scale = monitor.scale_factor();
        let k = platform::native_per_physical(scale);
        let area = |x: i32, y: i32, w: u32, h: u32| Area {
            left: x as f64 * k,
            top: y as f64 * k,
            right: (x as f64 + w as f64) * k,
            bottom: (y as f64 + h as f64) * k,
        };
        let (p, s, work) = (monitor.position(), monitor.size(), monitor.work_area());
        let display = Display {
            bounds: area(p.x, p.y, s.width, s.height),
            work: area(work.position.x, work.position.y, work.size.width, work.size.height),
            unit: platform::native_per_logical(scale),
        };
        if primary.as_ref().is_some_and(|m| m.position() == p) {
            list.insert(0, display);
        } else {
            list.push(display);
        }
    }
    Ok(list)
}

fn cover(window: &WebviewWindow, display: &Display) -> tauri::Result<()> {
    let b = display.bounds;
    if cfg!(windows) {
        window.set_position(PhysicalPosition::new(b.left, b.top))?;
        window.set_size(PhysicalSize::new(b.right - b.left, b.bottom - b.top - 1.0))
    } else {
        window.set_position(LogicalPosition::new(b.left, b.top))?;
        window.set_size(LogicalSize::new(b.right - b.left, b.bottom - b.top))
    }
}

fn watch(app: AppHandle, window: WebviewWindow) -> tauri::Result<()> {
    let mut screens = displays(&app)?;
    let mut current: Option<Display> = None;
    let mut mouse: Option<Mouse> = None;
    let mut surfaces: Vec<Surface> = Vec::new();
    let mut work: Option<(Area, Area)> = None;
    let (mut work_at, mut work_moved) = (Instant::now(), Instant::now());
    let mut pointer = (0.0, 0.0);
    let mut front: Option<(String, Area)> = None;
    let mut held = false;
    let mut gliding = false;
    let (mut screens_at, mut surfaces_at, mut mouse_at) =
        (Instant::now(), Instant::now(), Instant::now());
    let mut surfaces_moved = Instant::now();
    let mut tick = TICK;
    platform::buttons();
    loop {
        std::thread::sleep(tick);
        let (left, right) = platform::buttons();
        let (home, swap, active) = {
            let state = app.state::<Mutex<Shared>>();
            let shared = state.lock().unwrap();
            (shared.kind == "home", shared.kind == "swap", shared.ready && !shared.hidden)
        };
        tick = if swap { TICK } else { CALM_TICK };
        if !active {
            continue;
        }
        if screens_at.elapsed() > SCREENS_EVERY {
            screens_at = Instant::now();
            screens = displays(&app)?;
        }
        let Some((x, y)) = platform::cursor() else {
            continue;
        };
        let under = screens.iter().find(|s| s.bounds.contains(x, y));
        let target = if home { screens.first() } else { under.or(current.as_ref()) };
        let Some(mut display) = target.or(screens.first()).copied() else {
            continue;
        };
        if home {
            let b = display.bounds;
            let edge = (x - b.left).min(b.right - x).min(y - b.top).min(b.bottom - y);
            if pointer != (x, y) && b.contains(x, y) && edge < EDGE * display.unit {
                work_moved = Instant::now();
            }
            pointer = (x, y);
            let every = if work_moved.elapsed() < CALM_AFTER { SURFACES_EVERY } else { CALM_WORK_EVERY };
            if work_at.elapsed() > every || work.is_none_or(|(bounds, _)| bounds != b) {
                work_at = Instant::now();
                let next = platform::work_area(&b).map(|area| (b, area));
                if next != work {
                    work_moved = Instant::now();
                }
                work = next;
            }
            if let Some((_, area)) = work {
                display.work = area;
            }
        }
        let (b, w, u) = (display.bounds, display.work, display.unit);
        if current != Some(display) {
            if current.is_none_or(|c| (c.bounds, c.unit) != (b, u)) {
                cover(&window, &display)?;
            }
            let screen = Screen {
                l: (w.left - b.left) / u,
                r: (w.right - b.left) / u,
                b: (w.bottom - b.top) / u,
                moved: current.is_some_and(|c| c.bounds != b),
            };
            current = Some(display);
            mouse = None;
            window.emit("screen", screen)?;
        }
        let next = Mouse { x: (x - b.left) / u, y: (y - b.top) / u, left, right };
        let every = if home && !left { CALM_MOVES_EVERY } else { MOVES_EVERY };
        let due = swap || mouse_at.elapsed() >= every;
        let clicked = mouse.as_ref().is_none_or(|m| (m.left, m.right) != (left, right));
        if clicked || (due && mouse.as_ref() != Some(&next)) {
            mouse_at = Instant::now();
            window.emit("mouse", &next)?;
            mouse = Some(next);
            if clicked {
                surfaces_moved = Instant::now();
            }
        }
        let every = if surfaces_moved.elapsed() < CALM_AFTER { SURFACES_EVERY } else { CALM_SURFACES_EVERY };
        if home && surfaces_at.elapsed() > every {
            let age = surfaces_at.elapsed().as_millis() as u64;
            surfaces_at = Instant::now();
            let seen = platform::front_window();
            let glides = !left && !held && seen.as_ref().zip(front.as_ref()).is_some_and(|((id, a), (old, o))| {
                id == old && (a.left - o.left).abs().max((a.top - o.top).abs()) > GLIDE * u
            });
            if glides && !gliding {
                window.emit("glide", age)?;
            }
            gliding = glides;
            held = left;
            front = seen.clone();
            let next: Vec<Surface> = seen
                .filter(|_| !glides)
                .filter(|(_, a)| a.top >= b.top && a.top < b.bottom)
                .map(|(id, a)| Surface {
                    id,
                    l: (a.left.max(b.left) - b.left) / u,
                    r: (a.right.min(b.right) - b.left) / u,
                    t: (a.top - b.top) / u,
                })
                .filter(|s| s.r - s.l > 100.0)
                .into_iter()
                .collect();
            if next != surfaces {
                window.emit("surfaces", &next)?;
                surfaces = next;
                surfaces_moved = Instant::now();
            }
        }
    }
}

fn check(app: &AppHandle, id: String, label: &str, key: Option<&str>) -> tauri::Result<CheckMenuItem<Wry>> {
    CheckMenuItem::with_id(app, id, label, true, false, key)
}

fn build_tray(app: &AppHandle) -> tauri::Result<Tray> {
    let mut kinds = Vec::new();
    for (id, label) in KINDS {
        kinds.push(check(app, format!("kind:{id}"), &named(label, DEFAULT_NAME), None)?);
    }
    let mut moods = Vec::new();
    for (id, label) in MOODS {
        moods.push(check(app, format!("mood:{id}"), label, None)?);
    }
    let auto = check(app, "mood:auto".into(), "Tự đổi cảm xúc", None)?;
    let mut sizes = Vec::new();
    for (id, label, _) in SIZES {
        sizes.push(check(app, format!("size:{id}"), label, None)?);
    }
    let startup = check(app, "startup".into(), "Khởi động cùng máy", None)?;
    let visible = MenuItem::with_id(app, "visible", visible_text(false, DEFAULT_NAME), true, None::<&str>)?;
    let next = MenuItem::with_id(app, "next", "Đổi kiểu", true, Some("Alt+G"))?;
    let animal = MenuItem::with_id(app, "animal", "Đổi con giáp", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Thoát", true, None::<&str>)?;
    let line = PredefinedMenuItem::separator(app)?;

    let refs = |items: &[CheckMenuItem<Wry>]| -> Vec<Box<dyn IsMenuItem<Wry>>> {
        items.iter().map(|i| Box::new(i.clone()) as Box<dyn IsMenuItem<Wry>>).collect()
    };
    let submenu = |title: &str, items: Vec<Box<dyn IsMenuItem<Wry>>>| {
        let items: Vec<&dyn IsMenuItem<Wry>> = items.iter().map(|i| i.as_ref()).collect();
        Submenu::with_items(app, title, true, &items)
    };
    let mood_menu = submenu("Cảm xúc", refs(&moods))?;
    let size_menu = submenu(&named("Cỡ {name}", DEFAULT_NAME), refs(&sizes))?;

    let menu = Menu::new(app)?;
    for item in &kinds {
        menu.append(item)?;
    }
    menu.append_items(&[&next, &animal, &line, &mood_menu, &auto, &size_menu, &line, &startup, &visible, &quit])?;

    TrayIconBuilder::with_id("goat")
        .icon(tauri::include_image!("icons/tray.png"))
        .tooltip("ZodiPet")
        .menu(&menu)
        .on_menu_event(|app, event| {
            if let Err(error) = on_menu(app, event.id().as_ref()) {
                eprintln!("menu: {error}");
            }
        })
        .build(app)?;
    Ok(Tray { kinds, moods, auto, sizes, startup, visible, size_menu })
}

fn startup_enabled(app: &AppHandle) -> bool {
    app.autolaunch().is_enabled().unwrap_or_else(|error| {
        eprintln!("startup: {error}");
        false
    })
}

fn set_startup(app: &AppHandle, on: bool) -> tauri::Result<()> {
    let manager = app.autolaunch();
    let result = if on { manager.enable() } else { manager.disable() };
    if let Err(error) = result {
        eprintln!("startup: {error}");
    }
    app.state::<Tray>().startup.set_checked(startup_enabled(app))
}

// Turned on once, on the first run; after that the user's choice stands.
// While it is on, register again so the entry follows the app when it is moved.
fn prepare_startup(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let dir = app.path().app_config_dir()?;
    let marker = dir.join("startup-default-applied");
    let first = !marker.exists();
    if first || startup_enabled(app) {
        app.autolaunch().enable()?;
    }
    if first {
        std::fs::create_dir_all(&dir)?;
        std::fs::write(marker, "")?;
    }
    Ok(())
}

fn set_hidden(app: &AppHandle, hidden: bool) -> tauri::Result<()> {
    let name = {
        let state = app.state::<Mutex<Shared>>();
        let mut shared = state.lock().unwrap();
        shared.hidden = hidden;
        shared.name.clone()
    };
    app.state::<Tray>().visible.set_text(visible_text(hidden, &name))?;
    if let Some(window) = app.get_webview_window("goat") {
        if hidden {
            window.hide()?;
        } else {
            window.show()?;
        }
    }
    sync_cursor(app)
}

fn on_menu(app: &AppHandle, id: &str) -> tauri::Result<()> {
    match id.split_once(':') {
        Some(("size", value)) => {
            if let Some(size) = SIZES.iter().find(|s| s.0 == value) {
                app.emit("size", size.2)?;
            }
        }
        Some((event, value)) => app.emit(event, value)?,
        None if id == "next" => app.emit("next-kind", ())?,
        None if id == "animal" => {
            set_hidden(app, false)?;
            app.emit("animal", ())?;
        }
        None if id == "startup" => set_startup(app, !startup_enabled(app))?,
        None if id == "visible" => {
            let hidden = app.state::<Mutex<Shared>>().lock().unwrap().hidden;
            set_hidden(app, !hidden)?;
        }
        None if id == "quit" => app.exit(0),
        None => {}
    }
    Ok(())
}

fn main() {
    let shortcut = Shortcut::new(Some(Modifiers::ALT), Code::KeyG);
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|_, _, _| {}))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _, event| {
                    if event.state() == ShortcutState::Pressed {
                        let _ = app.emit("next-kind", ());
                    }
                })
                .build(),
        )
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .manage(Mutex::new(Shared::default()))
        .invoke_handler(tauri::generate_handler![state_changed, set_interactive, startup])
        .setup(move |app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let handle = app.handle().clone();
            app.manage(build_tray(&handle)?);
            if !cfg!(debug_assertions) {
                if let Err(error) = prepare_startup(&handle) {
                    eprintln!("startup: {error}");
                }
            }
            app.state::<Tray>().startup.set_checked(startup_enabled(&handle))?;
            if let Err(error) = app.global_shortcut().register(shortcut) {
                eprintln!("shortcut: {error}");
            }

            let window = WebviewWindowBuilder::new(app, "goat", WebviewUrl::default())
                .title("ZodiPet")
                .transparent(true)
                .decorations(false)
                .shadow(false)
                .resizable(false)
                .skip_taskbar(true)
                .always_on_top(true)
                .focused(false)
                .focusable(false)
                .accept_first_mouse(true)
                .build()?;
            window.set_ignore_cursor_events(true)?;
            platform::prepare_window(&window)?;
            if let Some(first) = displays(&handle)?.first() {
                cover(&window, first)?;
            }
            std::thread::spawn(move || {
                if let Err(error) = watch(handle.clone(), window) {
                    eprintln!("watch: {error}");
                    handle.exit(1);
                }
            });
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("không khởi động được ZodiPet")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                if app.state::<Mutex<Shared>>().lock().unwrap().cursor_hidden {
                    platform::show_cursor();
                }
            }
        });
}

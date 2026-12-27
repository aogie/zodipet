use core_foundation::base::{CFType, TCFType};
use core_foundation::boolean::CFBoolean;
use core_foundation::dictionary::CFDictionary;
use core_foundation::number::CFNumber;
use core_foundation::string::{CFString, CFStringRef};
use core_graphics::display::CGDisplay;
use core_graphics::event::CGEvent;
use core_graphics::event_source::{CGEventSource, CGEventSourceStateID};
use core_graphics::geometry::CGRect;
use core_graphics::window::{
    copy_window_info, kCGNullWindowID, kCGWindowAlpha, kCGWindowBounds, kCGWindowLayer,
    kCGWindowListExcludeDesktopElements, kCGWindowListOptionOnScreenOnly, kCGWindowNumber,
    kCGWindowOwnerPID,
};
use objc2::runtime::AnyObject;
use objc2::{msg_send, sel};
use std::ffi::c_void;
use std::sync::atomic::{AtomicU32, Ordering};

use crate::Area;

const POPUP_MENU_LEVEL: isize = 101;
const ALL_SPACES: usize = 1 << 0;
const STATIONARY: usize = 1 << 4;
const IGNORES_CYCLE: usize = 1 << 6;
const FULL_SCREEN_AUXILIARY: usize = 1 << 8;

const LEFT_DOWN: u32 = 1;
const RIGHT_DOWN: u32 = 3;
const CONTROL: u64 = 1 << 18;

static PRESSES: [AtomicU32; 2] = [AtomicU32::new(0), AtomicU32::new(0)];

extern "C" {
    fn CGEventSourceButtonState(state: i32, button: u32) -> bool;
    fn CGEventSourceCounterForEventType(state: i32, event: u32) -> u32;
    fn CGEventSourceFlagsState(state: i32) -> u64;
}

pub fn native_per_logical(_scale: f64) -> f64 {
    1.0
}

pub fn native_per_physical(scale: f64) -> f64 {
    1.0 / scale
}

pub fn cursor() -> Option<(f64, f64)> {
    let source = CGEventSource::new(CGEventSourceStateID::CombinedSessionState).ok()?;
    let point = CGEvent::new(source).ok()?.location();
    Some((point.x, point.y))
}

pub fn buttons() -> (bool, bool) {
    let pressed = |button: u32, event: u32| unsafe {
        let count = CGEventSourceCounterForEventType(0, event);
        let tapped = PRESSES[button as usize].swap(count, Ordering::Relaxed) != count;
        CGEventSourceButtonState(0, button) || tapped
    };
    let (left, right) = (pressed(0, LEFT_DOWN), pressed(1, RIGHT_DOWN));
    let control = unsafe { CGEventSourceFlagsState(0) } & CONTROL != 0;
    (left && !control, right || (left && control))
}

fn number(info: &CFDictionary<CFString, CFType>, key: CFStringRef) -> Option<f64> {
    let key = unsafe { CFString::wrap_under_get_rule(key) };
    info.find(&key)?.downcast::<CFNumber>()?.to_f64()
}

pub fn front_window() -> Option<(String, Area)> {
    let own = std::process::id() as f64;
    let list = copy_window_info(
        kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements,
        kCGNullWindowID,
    )?;
    for item in list.iter() {
        let info: CFDictionary<CFString, CFType> =
            unsafe { CFDictionary::wrap_under_get_rule(*item as _) };
        unsafe {
            if number(&info, kCGWindowLayer) != Some(0.0)
                || number(&info, kCGWindowOwnerPID) == Some(own)
                || number(&info, kCGWindowAlpha).unwrap_or(1.0) < 0.1
            {
                continue;
            }
        }
        let key = unsafe { CFString::wrap_under_get_rule(kCGWindowBounds) };
        let bounds = info.find(&key)?.downcast::<CFDictionary>()?;
        let rect = CGRect::from_dict_representation(&bounds)?;
        if rect.size.width < 200.0 || rect.size.height < 100.0 {
            continue;
        }
        let id = number(&info, unsafe { kCGWindowNumber })?;
        return Some((
            format!("w{id}"),
            Area {
                left: rect.origin.x,
                top: rect.origin.y,
                right: rect.origin.x + rect.size.width,
                bottom: rect.origin.y + rect.size.height,
            },
        ));
    }
    None
}

pub fn work_area(_bounds: &Area) -> Option<Area> {
    None
}

pub fn prepare_window(window: &tauri::WebviewWindow) -> tauri::Result<()> {
    let ns_window = window.ns_window()? as *mut AnyObject;
    unsafe {
        let _: () = msg_send![ns_window, setLevel: POPUP_MENU_LEVEL + 1];
        let _: () = msg_send![
            ns_window,
            setCollectionBehavior: ALL_SPACES | STATIONARY | IGNORES_CYCLE | FULL_SCREEN_AUXILIARY
        ];
        let can: bool = msg_send![ns_window, respondsToSelector: sel!(_setPreventsActivation:)];
        if can {
            let _: () = msg_send![ns_window, _setPreventsActivation: true];
        }
    }
    Ok(())
}

fn allow_background_cursor() {
    type DefaultConnection = unsafe extern "C" fn() -> i32;
    type SetProperty = unsafe extern "C" fn(i32, i32, CFStringRef, *const c_void) -> i32;
    unsafe {
        let connection = libc::dlsym(libc::RTLD_DEFAULT, c"_CGSDefaultConnection".as_ptr());
        let set = libc::dlsym(libc::RTLD_DEFAULT, c"CGSSetConnectionProperty".as_ptr());
        if connection.is_null() || set.is_null() {
            return;
        }
        let connection: DefaultConnection = std::mem::transmute(connection);
        let set: SetProperty = std::mem::transmute(set);
        let id = connection();
        let key = CFString::from_static_string("SetsCursorInBackground");
        set(id, id, key.as_concrete_TypeRef(), CFBoolean::true_value().as_CFTypeRef());
    }
}

pub fn hide_cursor() {
    allow_background_cursor();
    let _ = CGDisplay::main().hide_cursor();
}

pub fn show_cursor() {
    let _ = CGDisplay::main().show_cursor();
}

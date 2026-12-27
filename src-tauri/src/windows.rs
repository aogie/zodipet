use windows::Win32::Foundation::{HWND, POINT, RECT};
use windows::Win32::Graphics::Dwm::{
    DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS,
};
use windows::Win32::Graphics::Gdi::{
    GetMonitorInfoW, MonitorFromPoint, MONITORINFO, MONITOR_DEFAULTTONEAREST,
};
use windows::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, VIRTUAL_KEY, VK_LBUTTON, VK_RBUTTON,
};
use windows::core::w;
use windows::Win32::UI::WindowsAndMessaging::{
    CreateCursor, FindWindowW, GetCursorPos, GetSystemMetrics, GetTopWindow, GetWindow,
    GetWindowLongPtrW, GetWindowRect, GetWindowThreadProcessId, IsIconic, IsWindowVisible, SetSystemCursor, SystemParametersInfoW,
    GWL_EXSTYLE, GW_HWNDNEXT, OCR_APPSTARTING, OCR_CROSS, OCR_HAND, OCR_IBEAM, OCR_NO, OCR_NORMAL,
    OCR_SIZEALL, OCR_SIZENESW, OCR_SIZENS, OCR_SIZENWSE, OCR_SIZEWE, OCR_UP, OCR_WAIT,
    SM_SWAPBUTTON, SPI_SETCURSORS, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS, WS_EX_TOOLWINDOW,
    WS_EX_TOPMOST,
};

use crate::Area;

const HIDDEN_BAR: f64 = 8.0;

pub fn native_per_logical(scale: f64) -> f64 {
    scale
}

pub fn native_per_physical(_scale: f64) -> f64 {
    1.0
}

pub fn cursor() -> Option<(f64, f64)> {
    let mut point = POINT::default();
    unsafe { GetCursorPos(&mut point) }.ok()?;
    Some((point.x as f64, point.y as f64))
}

fn pressed(key: VIRTUAL_KEY) -> bool {
    unsafe { GetAsyncKeyState(key.0 as i32) != 0 }
}

pub fn buttons() -> (bool, bool) {
    let (left, right) = (pressed(VK_LBUTTON), pressed(VK_RBUTTON));
    if unsafe { GetSystemMetrics(SM_SWAPBUTTON) } != 0 {
        (right, left)
    } else {
        (left, right)
    }
}

fn attribute<T: Default>(window: HWND, name: windows::Win32::Graphics::Dwm::DWMWINDOWATTRIBUTE) -> Option<T> {
    let mut value = T::default();
    unsafe {
        DwmGetWindowAttribute(
            window,
            name,
            &mut value as *mut T as *mut _,
            std::mem::size_of::<T>() as u32,
        )
    }
    .ok()?;
    Some(value)
}

pub fn front_window() -> Option<(String, Area)> {
    let own = std::process::id();
    let mut next = unsafe { GetTopWindow(None) }.ok();
    while let Some(window) = next {
        next = unsafe { GetWindow(window, GW_HWNDNEXT) }.ok();
        let style = unsafe { GetWindowLongPtrW(window, GWL_EXSTYLE) } as u32;
        let mut process = 0;
        unsafe { GetWindowThreadProcessId(window, Some(&mut process)) };
        if process == own
            || !unsafe { IsWindowVisible(window) }.as_bool()
            || unsafe { IsIconic(window) }.as_bool()
            || style & (WS_EX_TOOLWINDOW.0 | WS_EX_TOPMOST.0) != 0
            || attribute::<u32>(window, DWMWA_CLOAKED).unwrap_or(0) != 0
        {
            continue;
        }
        let Some(rect) = attribute::<RECT>(window, DWMWA_EXTENDED_FRAME_BOUNDS) else {
            continue;
        };
        if rect.right - rect.left < 200 || rect.bottom - rect.top < 100 {
            continue;
        }
        return Some((
            format!("w{}", window.0 as usize),
            area(rect),
        ));
    }
    None
}

fn beside(bounds: &Area, work: Area, bar: Area) -> Area {
    let (left, top) = (bar.left.max(bounds.left), bar.top.max(bounds.top));
    let (right, bottom) = (bar.right.min(bounds.right), bar.bottom.min(bounds.bottom));
    if (right - left).min(bottom - top) <= HIDDEN_BAR {
        return work;
    }
    let (upright, middle) = (
        bar.bottom - bar.top > bar.right - bar.left,
        (bounds.left + bounds.right) / 2.0,
    );
    if upright && left > middle {
        Area { right: work.right.min(left), ..work }
    } else if upright {
        Area { left: work.left.max(right), ..work }
    } else if top > (bounds.top + bounds.bottom) / 2.0 {
        Area { bottom: work.bottom.min(top), ..work }
    } else {
        Area { top: work.top.max(bottom), ..work }
    }
}

fn area(rect: RECT) -> Area {
    Area {
        left: rect.left as f64,
        top: rect.top as f64,
        right: rect.right as f64,
        bottom: rect.bottom as f64,
    }
}

pub fn work_area(bounds: &Area) -> Option<Area> {
    let center = POINT {
        x: ((bounds.left + bounds.right) / 2.0) as i32,
        y: ((bounds.top + bounds.bottom) / 2.0) as i32,
    };
    let mut info = MONITORINFO {
        cbSize: std::mem::size_of::<MONITORINFO>() as u32,
        ..Default::default()
    };
    let mut bar = RECT::default();
    unsafe {
        let monitor = MonitorFromPoint(center, MONITOR_DEFAULTTONEAREST);
        GetMonitorInfoW(monitor, &mut info).ok().ok()?;
        let shown = FindWindowW(w!("Shell_TrayWnd"), None)
            .ok()
            .filter(|tray| IsWindowVisible(*tray).as_bool())
            .is_some_and(|tray| GetWindowRect(tray, &mut bar).is_ok());
        Some(if shown { beside(bounds, area(info.rcWork), area(bar)) } else { area(info.rcWork) })
    }
}

pub fn prepare_window(_window: &tauri::WebviewWindow) -> tauri::Result<()> {
    show_cursor();
    Ok(())
}

pub fn hide_cursor() {
    let and_mask = [0xffu8; 128];
    let xor_mask = [0u8; 128];
    for id in [
        OCR_APPSTARTING, OCR_CROSS, OCR_HAND, OCR_IBEAM, OCR_NO, OCR_NORMAL, OCR_SIZEALL,
        OCR_SIZENESW, OCR_SIZENS, OCR_SIZENWSE, OCR_SIZEWE, OCR_UP, OCR_WAIT,
    ] {
        unsafe {
            if let Ok(blank) =
                CreateCursor(None, 0, 0, 32, 32, and_mask.as_ptr() as _, xor_mask.as_ptr() as _)
            {
                let _ = SetSystemCursor(blank, id);
            }
        }
    }
}

pub fn show_cursor() {
    let _ = unsafe {
        SystemParametersInfoW(SPI_SETCURSORS, 0, None, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0))
    };
}

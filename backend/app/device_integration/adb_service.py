import os
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional


STATUS_MAP = {
    "1": "Unknown",
    "2": "Charging",
    "3": "Discharging",
    "4": "Not Charging",
    "5": "Full",
}

HEALTH_MAP = {
    "1": "Unknown",
    "2": "Good",
    "3": "Overheat",
    "4": "Dead",
    "5": "Over Voltage",
    "6": "Unspecified Failure",
    "7": "Cold",
}


def find_adb_executable() -> Optional[str]:
    """Locate adb.exe on Windows 11 or adb on POSIX."""
    adb_in_path = shutil.which("adb")
    if adb_in_path:
        return adb_in_path

    candidates = []
    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data:
        candidates.append(Path(local_app_data) / "Android" / "Sdk" / "platform-tools" / "adb.exe")
    user_profile = os.environ.get("USERPROFILE")
    if user_profile:
        candidates.append(Path(user_profile) / "AppData" / "Local" / "Android" / "Sdk" / "platform-tools" / "adb.exe")
    candidates.extend([
        Path("C:/platform-tools/adb.exe"),
        Path("C:/Android/platform-tools/adb.exe"),
    ])

    for path in candidates:
        if path.exists() and path.is_file():
            return str(path)
    return None


def _run_adb(args: List[str], timeout: int = 5) -> Dict[str, Any]:
    adb_path = find_adb_executable()
    if not adb_path:
        return {
            "ok": False,
            "error": "ADB executable not found on system PATH or standard Android SDK locations.",
            "adb_available": False,
            "stdout": "",
        }
    try:
        proc = subprocess.run(
            [adb_path, *args],
            capture_output=True,
            text=True,
            timeout=timeout,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        if proc.returncode != 0:
            return {
                "ok": False,
                "adb_available": True,
                "error": proc.stderr.strip() or f"ADB exited with code {proc.returncode}",
                "stdout": proc.stdout.strip(),
            }
        return {
            "ok": True,
            "adb_available": True,
            "error": None,
            "stdout": proc.stdout,
        }
    except subprocess.TimeoutExpired:
        return {
            "ok": False,
            "adb_available": True,
            "error": "ADB command timed out.",
            "stdout": "",
        }
    except Exception as exc:
        return {
            "ok": False,
            "adb_available": True,
            "error": str(exc),
            "stdout": "",
        }


def _get_prop(serial: str, prop: str) -> Optional[str]:
    res = _run_adb(["-s", serial, "shell", "getprop", prop])
    if res["ok"]:
        val = res["stdout"].strip()
        return val if val else None
    return None


def detect_devices() -> Dict[str, Any]:
    """Detect USB-connected Android devices via ADB without fabricating any device."""
    res = _run_adb(["devices", "-l"])
    if not res["adb_available"]:
        return {
            "adb_available": False,
            "connected": False,
            "state": "adb_missing",
            "devices": [],
            "message": res["error"],
        }
    if not res["ok"]:
        return {
            "adb_available": True,
            "connected": False,
            "state": "error",
            "devices": [],
            "message": res["error"],
        }

    lines = [line.strip() for line in res["stdout"].splitlines() if line.strip()]
    devices = []
    for line in lines[1:]:  # Skip 'List of devices attached'
        parts = line.split()
        if len(parts) < 2:
            continue
        serial = parts[0]
        state = parts[1]
        manufacturer = None
        model = None
        android_version = None

        if state == "device":
            manufacturer = _get_prop(serial, "ro.product.manufacturer")
            model = _get_prop(serial, "ro.product.model")
            android_version = _get_prop(serial, "ro.build.version.release")

        devices.append({
            "serial": serial,
            "state": state,
            "manufacturer": manufacturer,
            "model": model,
            "android_version": android_version,
            "authorized": state == "device",
        })

    authorized_devices = [d for d in devices if d["state"] == "device"]
    unauthorized_devices = [d for d in devices if d["state"] == "unauthorized"]

    if authorized_devices:
        primary = authorized_devices[0]
        return {
            "adb_available": True,
            "connected": True,
            "state": "connected",
            "serial": primary["serial"],
            "manufacturer": primary["manufacturer"],
            "model": primary["model"],
            "android_version": primary["android_version"],
            "devices": devices,
            "message": "Android device connected and authorized via USB Debugging.",
        }

    if unauthorized_devices:
        primary = unauthorized_devices[0]
        return {
            "adb_available": True,
            "connected": False,
            "state": "unauthorized",
            "serial": primary["serial"],
            "manufacturer": None,
            "model": None,
            "android_version": None,
            "devices": devices,
            "message": "Device detected but USB Debugging is unauthorized. Accept the RSA prompt on your phone.",
        }

    return {
        "adb_available": True,
        "connected": False,
        "state": "disconnected",
        "serial": None,
        "manufacturer": None,
        "model": None,
        "android_version": None,
        "devices": devices,
        "message": "No USB-connected Android device detected.",
    }


def _read_sysfs_int(serial: str, path: str) -> Optional[int]:
    res = _run_adb(["-s", serial, "shell", f"cat {path} 2>/dev/null"])
    if not res["ok"]:
        return None
    raw = res["stdout"].strip()
    if not raw or not re.match(r"^-?\d+$", raw):
        return None
    return int(raw)


def get_live_battery_telemetry(serial: Optional[str] = None) -> Dict[str, Any]:
    """Read real battery telemetry via ADB dumpsys battery & sysfs. Never fabricates readings."""
    detection = detect_devices()
    if not detection["connected"]:
        return {
            "connected": False,
            "state": detection["state"],
            "message": detection["message"],
            "source_type": "unavailable",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "telemetry": None,
        }

    target_serial = serial or detection["serial"]
    res = _run_adb(["-s", target_serial, "shell", "dumpsys", "battery"])
    if not res["ok"]:
        return {
            "connected": False,
            "state": "error",
            "message": res["error"] or "Failed to read dumpsys battery.",
            "source_type": "unavailable",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "telemetry": None,
        }

    parsed: Dict[str, str] = {}
    for line in res["stdout"].splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            parsed[k.strip().lower()] = v.strip()

    level = int(parsed["level"]) if parsed.get("level", "").isdigit() else None
    scale = int(parsed["scale"]) if parsed.get("scale", "").isdigit() else 100
    if level is not None and scale > 0 and scale != 100:
        level = round((level / scale) * 100)

    voltage_mv = int(parsed["voltage"]) if parsed.get("voltage", "").isdigit() else None
    voltage_v = round(voltage_mv / 1000.0, 3) if voltage_mv is not None else None

    temp_tenths = int(parsed["temperature"]) if re.match(r"^-?\d+$", parsed.get("temperature", "")) else None
    temperature_c = round(temp_tenths / 10.0, 1) if temp_tenths is not None else None

    status_code = parsed.get("status", "1")
    health_code = parsed.get("health", "1")

    ac_powered = parsed.get("ac powered", "false").lower() == "true"
    usb_powered = parsed.get("usb powered", "false").lower() == "true"
    wireless_powered = parsed.get("wireless powered", "false").lower() == "true"
    charging_source = (
        "AC Adapter" if ac_powered else "USB" if usb_powered else "Wireless" if wireless_powered else "Battery"
    )

    # Optional sysfs metrics (not supported on all Android kernels without root)
    current_ua = _read_sysfs_int(target_serial, "/sys/class/power_supply/battery/current_now")
    current_ma = round(current_ua / 1000.0, 1) if current_ua is not None else None

    charge_uah = _read_sysfs_int(target_serial, "/sys/class/power_supply/battery/charge_counter")
    charge_counter_mah = round(charge_uah / 1000.0, 1) if charge_uah is not None else None

    design_uah = _read_sysfs_int(target_serial, "/sys/class/power_supply/battery/charge_full_design")
    design_capacity_mah = round(design_uah / 1000.0, 1) if design_uah is not None else None

    full_uah = _read_sysfs_int(target_serial, "/sys/class/power_supply/battery/charge_full")
    full_capacity_mah = round(full_uah / 1000.0, 1) if full_uah is not None else None

    telemetry = {
        "serial": target_serial,
        "manufacturer": detection.get("manufacturer"),
        "model": detection.get("model"),
        "level": level,
        "voltage_mv": voltage_mv,
        "voltage_v": voltage_v,
        "temperature_c": temperature_c,
        "status": STATUS_MAP.get(status_code, "Unknown"),
        "health_oem": HEALTH_MAP.get(health_code, "Unknown"),
        "technology": parsed.get("technology") or "Unknown",
        "charging_source": charging_source,
        "current_ma": current_ma,
        "charge_counter_mah": charge_counter_mah,
        "design_capacity_mah": design_capacity_mah,
        "full_capacity_mah": full_capacity_mah,
        "supported_metrics": {
            "level": level is not None,
            "voltage": voltage_v is not None,
            "temperature": temperature_c is not None,
            "current_ma": current_ma is not None,
            "charge_counter_mah": charge_counter_mah is not None,
            "design_capacity_mah": design_capacity_mah is not None,
        },
    }

    return {
        "connected": True,
        "state": "connected",
        "message": "Live telemetry read successfully via ADB.",
        "source_type": "live_adb",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "telemetry": telemetry,
    }

from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

from app.database.db import init_db, db_session
from app.device_integration.adb_service import detect_devices, get_live_battery_telemetry
from app.models.ai_predictor import predictor_instance
from app.sustainability.engine import evaluate_sustainability
from app.reports.report_generator import generate_csv_report, generate_pdf_report

app = FastAPI(
    title="VoltWise AI API",
    description="AI-Powered Battery Management & Sustainability Intelligence Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


class PredictionRequest(BaseModel):
    cycles: float = Field(default=65.0, ge=0, le=1000)
    avg_temp_c: float = Field(default=31.0, ge=0, le=70)
    discharge_current_a: float = Field(default=2.0, ge=0.2, le=15.0)
    internal_res_mohm: float = Field(default=72.0, ge=10.0, le=500.0)


class ThermalConfigUpdate(BaseModel):
    warning_temp_c: float = Field(ge=30.0, le=55.0)
    critical_temp_c: float = Field(ge=35.0, le=65.0)


class SustainabilityRequest(BaseModel):
    soh_pct: float = Field(default=82.0, ge=40.0, le=100.0)
    capacity_wh: float = Field(default=18.5, ge=1.0, le=200000.0)
    annual_cycles: int = Field(default=300, ge=10, le=2000)
    renewable_share_pct: float = Field(default=75.0, ge=0.0, le=100.0)
    second_life_min_soh: float = Field(default=70.0, ge=50.0, le=85.0)
    second_life_max_soh: float = Field(default=85.0, ge=70.0, le=95.0)
    chemistry: str = Field(default="NMC")


class SettingsUpdate(BaseModel):
    polling_interval_s: int = Field(ge=2, le=60)
    second_life_soh_min: float = Field(ge=50.0, le=85.0)
    second_life_soh_max: float = Field(ge=70.0, le=95.0)
    grid_emission_factor: float = Field(ge=0.01, le=2.0)
    solar_emission_factor: float = Field(ge=0.0, le=0.5)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "VoltWise AI Backend", "timestamp": datetime.now(timezone.utc).isoformat()}


@app.get("/api/device/detect")
def api_device_detect():
    return detect_devices()


@app.get("/api/device/battery-info")
def api_device_battery_info(serial: Optional[str] = Query(default=None)):
    return get_live_battery_telemetry(serial=serial)


@app.get("/api/telemetry/live")
def api_live_telemetry(serial: Optional[str] = Query(default=None), record: bool = Query(default=True)):
    result = get_live_battery_telemetry(serial=serial)
    if result["connected"] and result["telemetry"] and record:
        t = result["telemetry"]
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO telemetry_logs (
                    device_serial, timestamp, level, voltage_v, temperature_c,
                    status, health_oem, current_ma, charge_counter_mah, source_type
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'live_adb')
                """,
                (
                    t["serial"],
                    result["timestamp"],
                    t["level"],
                    t["voltage_v"],
                    t["temperature_c"],
                    t["status"],
                    t["health_oem"],
                    t["current_ma"],
                    t["charge_counter_mah"],
                ),
            )
    return result


@app.get("/api/telemetry/history")
def api_telemetry_history(limit: int = Query(default=50, ge=1, le=500)):
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return {
        "count": len(rows),
        "source_type": "historical_observation" if rows else "empty",
        "records": [dict(r) for r in reversed(rows)],
    }


@app.get("/api/analytics")
def api_battery_analytics(limit: int = Query(default=100, ge=10, le=500)):
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()

    if rows:
        records = [dict(r) for r in reversed(rows)]
        temps = [r["temperature_c"] for r in records if r["temperature_c"] is not None]
        volts = [r["voltage_v"] for r in records if r["voltage_v"] is not None]
        return {
            "data_label": "Historical Observation (SQLite ADB Logs)",
            "has_real_data": True,
            "summary": {
                "sample_count": len(records),
                "avg_temp_c": round(sum(temps) / len(temps), 2) if temps else None,
                "max_temp_c": max(temps) if temps else None,
                "avg_voltage_v": round(sum(volts) / len(volts), 3) if volts else None,
            },
            "series": records,
        }

    # Clearly labelled demonstration series when no ADB logs exist yet
    demo_series = [
        {"timestamp": "09:00", "level": 62, "voltage_v": 3.92, "temperature_c": 29.4, "status": "Charging"},
        {"timestamp": "10:00", "level": 76, "voltage_v": 4.08, "temperature_c": 31.8, "status": "Charging"},
        {"timestamp": "11:00", "level": 88, "voltage_v": 4.21, "temperature_c": 33.2, "status": "Charging"},
        {"timestamp": "12:00", "level": 84, "voltage_v": 4.18, "temperature_c": 31.5, "status": "Discharging"},
        {"timestamp": "13:00", "level": 74, "voltage_v": 4.06, "temperature_c": 30.1, "status": "Discharging"},
        {"timestamp": "14:00", "level": 68, "voltage_v": 3.98, "temperature_c": 29.6, "status": "Discharging"},
        {"timestamp": "15:00", "level": 59, "voltage_v": 3.89, "temperature_c": 28.9, "status": "Discharging"},
    ]
    return {
        "data_label": "Demonstration Data (No ADB Logs Recorded Yet)",
        "has_real_data": False,
        "summary": {
            "sample_count": len(demo_series),
            "avg_temp_c": 30.64,
            "max_temp_c": 33.2,
            "avg_voltage_v": 4.046,
        },
        "series": demo_series,
    }


@app.get("/api/predictions/model-info")
def api_model_info():
    return {
        "data_label": "NASA EV Benchmark Scope",
        "metrics": predictor_instance.metrics,
        "dataset_separation_policy": (
            "Android ADB phone telemetry and NASA EV lithium-ion datasets are kept strictly separate. "
            "EV models are never applied directly to phone readings without domain validation."
        ),
    }


@app.post("/api/predictions/run")
def api_run_prediction(req: PredictionRequest):
    pred = predictor_instance.predict(
        cycles=req.cycles,
        avg_temp_c=req.avg_temp_c,
        discharge_current_a=req.discharge_current_a,
        internal_res_mohm=req.internal_res_mohm,
    )
    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO prediction_history (
                timestamp, model_name, dataset_scope, predicted_soh,
                predicted_rul_cycles, confidence_score, mae, rmse, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                pred["timestamp"],
                "RandomForest (SOH) + XGBoost (RUL)",
                "NASA EV Benchmark",
                pred["predicted_soh_pct"],
                pred["predicted_rul_cycles"],
                pred["confidence_score"],
                pred["model_metrics"]["soh_model"]["mae_pct"],
                pred["model_metrics"]["soh_model"]["rmse_pct"],
                f"Cycles={req.cycles}, Temp={req.avg_temp_c}C",
            ),
        )
    return pred


@app.get("/api/predictions/history")
def api_prediction_history(limit: int = Query(default=20, ge=1, le=100)):
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM prediction_history ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return {"records": [dict(r) for r in rows]}


@app.get("/api/smart-charging")
def api_smart_charging():
    live = get_live_battery_telemetry()
    t = live.get("telemetry") if live.get("connected") else None

    level = t["level"] if t else 78
    temp = t["temperature_c"] if t else 31.4
    status = t["status"] if t else "Discharging"
    source = "live_adb" if t else "demonstration"

    recommendations = [
        {
            "id": "soc-window",
            "priority": "high" if level >= 85 and status == "Charging" else "normal",
            "title": "Maintain 20%–80% Daily Charge Window",
            "detail": (
                "Current SOC is above 85% while charging — unplugging soon reduces high-voltage cathode oxidation."
                if level >= 85 and status == "Charging"
                else "Keeping routine charges between 20% and 80% minimizes lithium plating and voltage stress."
            ),
        },
        {
            "id": "thermal-charge",
            "priority": "high" if temp >= 38.0 else "normal",
            "title": "Avoid High-Wattage Charging Above 38°C",
            "detail": (
                f"Current battery temperature ({temp}°C) is elevated. Allow cooling before fast charging."
                if temp >= 38.0
                else f"Current temperature ({temp}°C) is within safe charging bounds (<38°C)."
            ),
        },
        {
            "id": "overnight",
            "priority": "normal",
            "title": "Avoid Prolonged 100% Trickle Hold",
            "detail": "Advisory only: VoltWise AI never overrides OS charging hardware; use your OEM adaptive charging setting.",
        },
    ]

    return {
        "advisory_only": True,
        "source_type": source,
        "current_snapshot": {"level": level, "temperature_c": temp, "status": status},
        "recommendations": recommendations,
    }


@app.get("/api/thermal")
def api_thermal_status():
    with db_session() as conn:
        cfg = dict(conn.execute("SELECT * FROM thermal_alerts_config WHERE id = 1").fetchone())
        logs = conn.execute(
            "SELECT timestamp, temperature_c, status FROM telemetry_logs WHERE temperature_c IS NOT NULL ORDER BY id DESC LIMIT 30"
        ).fetchall()

    live = get_live_battery_telemetry()
    current_temp = live["telemetry"]["temperature_c"] if live.get("connected") and live.get("telemetry") else None

    history = [dict(r) for r in reversed(logs)]
    data_label = "Live & Historical ADB Readings" if (current_temp is not None or history) else "Demonstration Thermal Baseline"

    if not history:
        history = [
            {"timestamp": "10:00", "temperature_c": 29.5, "status": "Discharging"},
            {"timestamp": "11:00", "temperature_c": 34.2, "status": "Charging"},
            {"timestamp": "12:00", "temperature_c": 38.6, "status": "Charging"},
            {"timestamp": "13:00", "temperature_c": 33.1, "status": "Discharging"},
            {"timestamp": "14:00", "temperature_c": 30.4, "status": "Discharging"},
        ]

    anomalies = [
        h for h in history if h["temperature_c"] >= cfg["warning_temp_c"]
    ]

    return {
        "data_label": data_label,
        "current_temp_c": current_temp,
        "config": cfg,
        "anomalies": anomalies,
        "history": history,
    }


@app.put("/api/thermal/config")
def api_update_thermal_config(cfg: ThermalConfigUpdate):
    now = datetime.now(timezone.utc).isoformat()
    with db_session() as conn:
        conn.execute(
            "UPDATE thermal_alerts_config SET warning_temp_c = ?, critical_temp_c = ?, updated_at = ? WHERE id = 1",
            (cfg.warning_temp_c, cfg.critical_temp_c, now),
        )
        updated = dict(conn.execute("SELECT * FROM thermal_alerts_config WHERE id = 1").fetchone())
    return {"status": "updated", "config": updated}


@app.post("/api/sustainability/evaluate")
def api_evaluate_sustainability(req: SustainabilityRequest):
    with db_session() as conn:
        settings = dict(conn.execute("SELECT * FROM app_settings WHERE id = 1").fetchone())
    return evaluate_sustainability(
        soh_pct=req.soh_pct,
        capacity_wh=req.capacity_wh,
        annual_cycles=req.annual_cycles,
        renewable_share_pct=req.renewable_share_pct,
        second_life_min_soh=req.second_life_min_soh,
        second_life_max_soh=req.second_life_max_soh,
        grid_emission_factor=settings["grid_emission_factor"],
        solar_emission_factor=settings["solar_emission_factor"],
        chemistry=req.chemistry,
    )


@app.get("/api/sustainability/summary")
def api_sustainability_summary():
    with db_session() as conn:
        settings = dict(conn.execute("SELECT * FROM app_settings WHERE id = 1").fetchone())
    return evaluate_sustainability(
        second_life_min_soh=settings["second_life_soh_min"],
        second_life_max_soh=settings["second_life_soh_max"],
        grid_emission_factor=settings["grid_emission_factor"],
        solar_emission_factor=settings["solar_emission_factor"],
    )


@app.get("/api/settings")
def api_get_settings():
    with db_session() as conn:
        settings = dict(conn.execute("SELECT * FROM app_settings WHERE id = 1").fetchone())
    return settings


@app.put("/api/settings")
def api_update_settings(payload: SettingsUpdate):
    now = datetime.now(timezone.utc).isoformat()
    with db_session() as conn:
        conn.execute(
            """
            UPDATE app_settings
            SET polling_interval_s = ?, second_life_soh_min = ?, second_life_soh_max = ?,
                grid_emission_factor = ?, solar_emission_factor = ?, updated_at = ?
            WHERE id = 1
            """,
            (
                payload.polling_interval_s,
                payload.second_life_soh_min,
                payload.second_life_soh_max,
                payload.grid_emission_factor,
                payload.solar_emission_factor,
                now,
            ),
        )
        updated = dict(conn.execute("SELECT * FROM app_settings WHERE id = 1").fetchone())
    return {"status": "updated", "settings": updated}


@app.get("/api/reports/export/csv")
def api_export_csv():
    device_info = detect_devices()
    with db_session() as conn:
        rows = [dict(r) for r in conn.execute("SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT 200").fetchall()]
    csv_text = generate_csv_report(rows, device_info)
    return Response(
        content=csv_text,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=voltwise_battery_report.csv"},
    )


@app.get("/api/reports/export/pdf")
def api_export_pdf():
    device_info = detect_devices()
    with db_session() as conn:
        rows = [dict(r) for r in conn.execute("SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT 50").fetchall()]
        settings = dict(conn.execute("SELECT * FROM app_settings WHERE id = 1").fetchone())
    sust = evaluate_sustainability(
        second_life_min_soh=settings["second_life_soh_min"],
        second_life_max_soh=settings["second_life_soh_max"],
        grid_emission_factor=settings["grid_emission_factor"],
        solar_emission_factor=settings["solar_emission_factor"],
    )
    pdf_bytes = generate_pdf_report(rows, device_info, sust)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=voltwise_battery_report.pdf"},
    )

import sqlite3
from pathlib import Path
from contextlib import contextmanager
from datetime import datetime, timezone

DB_PATH = Path(__file__).resolve().parent.parent.parent / "voltwise.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


@contextmanager
def db_session():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with db_session() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS telemetry_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_serial TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                level INTEGER,
                voltage_v REAL,
                temperature_c REAL,
                status TEXT,
                health_oem TEXT,
                current_ma REAL,
                charge_counter_mah REAL,
                source_type TEXT NOT NULL DEFAULT 'live_adb'
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS prediction_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                model_name TEXT NOT NULL,
                dataset_scope TEXT NOT NULL,
                predicted_soh REAL,
                predicted_rul_cycles INTEGER,
                confidence_score REAL,
                mae REAL,
                rmse REAL,
                notes TEXT
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS thermal_alerts_config (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                warning_temp_c REAL NOT NULL DEFAULT 38.0,
                critical_temp_c REAL NOT NULL DEFAULT 43.0,
                updated_at TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS app_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                polling_interval_s INTEGER NOT NULL DEFAULT 5,
                second_life_soh_min REAL NOT NULL DEFAULT 70.0,
                second_life_soh_max REAL NOT NULL DEFAULT 85.0,
                grid_emission_factor REAL NOT NULL DEFAULT 0.475,
                solar_emission_factor REAL NOT NULL DEFAULT 0.045,
                updated_at TEXT NOT NULL
            )
            """
        )
        now = datetime.now(timezone.utc).isoformat()
        cur.execute(
            """
            INSERT OR IGNORE INTO thermal_alerts_config (id, warning_temp_c, critical_temp_c, updated_at)
            VALUES (1, 38.0, 43.0, ?)
            """,
            (now,),
        )
        cur.execute(
            """
            INSERT OR IGNORE INTO app_settings (
                id, polling_interval_s, second_life_soh_min, second_life_soh_max,
                grid_emission_factor, solar_emission_factor, updated_at
            )
            VALUES (1, 5, 70.0, 85.0, 0.475, 0.045, ?)
            """,
            (now,),
        )

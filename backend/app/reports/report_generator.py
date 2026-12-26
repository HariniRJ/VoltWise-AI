import csv
import io
from datetime import datetime, timezone
from typing import Dict, Any, List
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


def generate_csv_report(telemetry_rows: List[Dict[str, Any]], device_info: Dict[str, Any]) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["VoltWise AI — Battery Telemetry & Sustainability Report"])
    writer.writerow(["Generated At (UTC)", datetime.now(timezone.utc).isoformat()])
    writer.writerow(["Device Connected", str(device_info.get("connected", False))])
    writer.writerow(["Device Model", f"{device_info.get('manufacturer') or 'N/A'} {device_info.get('model') or ''}".strip()])
    writer.writerow([])
    writer.writerow(["Timestamp", "Device Serial", "Level (%)", "Voltage (V)", "Temp (C)", "Status", "OEM Health", "Current (mA)", "Source Type"])

    if not telemetry_rows:
        writer.writerow(["No recorded ADB telemetry rows in local SQLite database."])
    else:
        for row in telemetry_rows:
            writer.writerow([
                row.get("timestamp"),
                row.get("device_serial"),
                row.get("level"),
                row.get("voltage_v"),
                row.get("temperature_c"),
                row.get("status"),
                row.get("health_oem"),
                row.get("current_ma") if row.get("current_ma") is not None else "Unsupported",
                row.get("source_type"),
            ])
    return output.getvalue()


def generate_pdf_report(
    telemetry_rows: List[Dict[str, Any]],
    device_info: Dict[str, Any],
    sustainability_summary: Dict[str, Any],
) -> bytes:
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    y = height - 50
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(50, y, "VoltWise AI — Battery & Sustainability Report")

    y -= 22
    pdf.setFont("Helvetica", 10)
    pdf.drawString(50, y, f"Generated (UTC): {datetime.now(timezone.utc).isoformat()}")

    y -= 24
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "1. Device & Data Source Summary")
    y -= 16
    pdf.setFont("Helvetica", 10)
    pdf.drawString(60, y, f"ADB Connected: {device_info.get('connected', False)} (State: {device_info.get('state', 'unknown')})")
    y -= 14
    pdf.drawString(60, y, f"Device: {device_info.get('manufacturer') or 'N/A'} {device_info.get('model') or ''}")
    y -= 14
    pdf.drawString(60, y, f"Recorded ADB Telemetry Samples: {len(telemetry_rows)}")

    y -= 24
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "2. Sustainability Scorecard (Scenario-Based Estimate)")
    y -= 16
    pdf.setFont("Helvetica", 10)
    sc = sustainability_summary.get("scorecard", {})
    pdf.drawString(60, y, f"Composite Score: {sc.get('total_score', 'N/A')} / 100 (Grade {sc.get('grade', 'N/A')})")
    y -= 14
    pdf.drawString(60, y, f"Second-Life Status: {sustainability_summary.get('second_life', {}).get('status', 'N/A')}")
    y -= 14
    gc = sustainability_summary.get("green_charging", {})
    pdf.drawString(60, y, f"Annual Grid vs Renewable Savings (Estimated): {gc.get('estimated_annual_savings_kg', 'N/A')} kg CO2e")

    y -= 24
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "3. Recent Telemetry Observations")
    y -= 16
    pdf.setFont("Helvetica", 9)
    if not telemetry_rows:
        pdf.drawString(60, y, "No live ADB telemetry observations stored yet.")
    else:
        for row in telemetry_rows[:12]:
            line = (
                f"{row.get('timestamp', '')[:19]} | Lvl: {row.get('level')}% | "
                f"V: {row.get('voltage_v')}V | T: {row.get('temperature_c')}C | {row.get('status')}"
            )
            pdf.drawString(60, y, line)
            y -= 13
            if y < 60:
                pdf.showPage()
                y = height - 50

    y -= 20
    pdf.setFont("Helvetica-Oblique", 8)
    pdf.drawString(50, max(40, y), "Disclaimer: AI predictions use NASA EV benchmark models; environmental metrics are scenario estimates.")

    pdf.save()
    buffer.seek(0)
    return buffer.getvalue()

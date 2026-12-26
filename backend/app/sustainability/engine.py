from typing import Dict, Any, List


def evaluate_sustainability(
    soh_pct: float = 82.0,
    capacity_wh: float = 18.5,
    annual_cycles: int = 300,
    renewable_share_pct: float = 75.0,
    second_life_min_soh: float = 70.0,
    second_life_max_soh: float = 85.0,
    grid_emission_factor: float = 0.475,
    solar_emission_factor: float = 0.045,
    chemistry: str = "NMC",
) -> Dict[str, Any]:
    """
    Computes all 5 Sustainability Intelligence submodules + Explainable Scorecard.
    All values are clearly tagged as scenario-based estimates under explicit assumptions.
    """
    # A. Second-Life Battery Intelligence
    if soh_pct >= second_life_max_soh:
        second_life_status = "Optimal for First-Life Continued Use"
        second_life_suitable = False
        second_life_note = (
            f"At {soh_pct:.1f}% SOH, the cell remains above the {second_life_max_soh:.0f}% "
            "second-life transition band and should stay in primary service."
        )
    elif second_life_min_soh <= soh_pct < second_life_max_soh:
        second_life_status = "Candidate for Second-Life Stationary Storage"
        second_life_suitable = True
        second_life_note = (
            f"SOH ({soh_pct:.1f}%) falls within the configurable {second_life_min_soh:.0f}–{second_life_max_soh:.0f}% "
            "window for low-C-rate stationary backup or solar micro-storage."
        )
    else:
        second_life_status = "Below Second-Life Threshold — Route to Recycling"
        second_life_suitable = False
        second_life_note = (
            f"SOH ({soh_pct:.1f}%) is below {second_life_min_soh:.0f}%. Direct material recovery is recommended."
        )

    second_life = {
        "status": second_life_status,
        "suitable_for_reuse": second_life_suitable,
        "criteria": {
            "min_soh_pct": second_life_min_soh,
            "max_soh_pct": second_life_max_soh,
            "current_soh_pct": soh_pct,
        },
        "target_applications": [
            {"name": "Residential Solar Buffer", "fit": "High" if second_life_suitable else "Low"},
            {"name": "Off-Grid IoT / Telecom Backup", "fit": "High" if second_life_suitable else "Low"},
            {"name": "Peak-Shaving Microgrid Pack", "fit": "Moderate" if second_life_suitable else "Low"},
        ],
        "assessment_note": second_life_note,
        "safety_disclaimer": (
            "Professional laboratory testing (capacity grading, internal resistance, thermal imaging, "
            "and BMS cell-balancing verification) is strictly required before any second-life deployment."
        ),
    }

    # B. Battery Recycling Intelligence
    cell_mass_kg = round(max(0.03, capacity_wh / 190.0), 3)  # ~190 Wh/kg assumption
    chem_fractions = {
        "NMC": {"lithium": 0.022, "cobalt": 0.045, "nickel": 0.135, "copper": 0.10, "aluminum": 0.12},
        "LCO": {"lithium": 0.024, "cobalt": 0.165, "nickel": 0.010, "copper": 0.10, "aluminum": 0.12},
        "LFP": {"lithium": 0.018, "cobalt": 0.000, "nickel": 0.000, "copper": 0.11, "aluminum": 0.13},
    }.get(chemistry.upper(), {"lithium": 0.022, "cobalt": 0.045, "nickel": 0.135, "copper": 0.10, "aluminum": 0.12})

    recovery_efficiency = {"lithium": 0.85, "cobalt": 0.94, "nickel": 0.93, "copper": 0.95, "aluminum": 0.92}
    recoverable_materials: List[Dict[str, Any]] = []
    for mat, frac in chem_fractions.items():
        gross_g = cell_mass_kg * 1000.0 * frac
        eff = recovery_efficiency[mat]
        recoverable_materials.append({
            "material": mat.capitalize(),
            "estimated_content_g": round(gross_g, 2),
            "recoverable_g": round(gross_g * eff, 2),
            "assumed_recovery_rate_pct": round(eff * 100, 1),
        })

    recycling = {
        "end_of_life_triggered": soh_pct < second_life_min_soh,
        "chemistry_assumption": chemistry.upper(),
        "estimated_cell_mass_kg": cell_mass_kg,
        "recoverable_materials": recoverable_materials,
        "guidance": [
            "Never dispose of lithium-ion cells in municipal waste due to thermal runaway fire risk.",
            "Discharge cells to <30% SOC and insulate terminals before certified e-waste transport.",
            "Prefer hydrometallurgical or direct cathode recycling over pyrometallurgical smelting for higher Li recovery.",
        ],
    }

    # C. Battery Lifecycle Tracking
    lifecycle = {
        "current_stage": (
            "First-Life Active" if soh_pct >= second_life_max_soh
            else "Second-Life Candidate" if soh_pct >= second_life_min_soh
            else "End-of-Life / Recycling"
        ),
        "stages": [
            {"stage": "1. Raw Material & Cell Mfg", "soh_range": "100%", "status": "completed"},
            {"stage": "2. First-Life Primary Use", "soh_range": f"100% – {second_life_max_soh:.0f}%", "status": "active" if soh_pct >= second_life_max_soh else "completed"},
            {"stage": "3. Second-Life Stationary Storage", "soh_range": f"{second_life_max_soh:.0f}% – {second_life_min_soh:.0f}%", "status": "active" if second_life_min_soh <= soh_pct < second_life_max_soh else ("upcoming" if soh_pct >= second_life_max_soh else "skipped")},
            {"stage": "4. Hydrometallurgical Recycling", "soh_range": f"< {second_life_min_soh:.0f}%", "status": "active" if soh_pct < second_life_min_soh else "upcoming"},
        ],
    }

    # D. Green Charging Intelligence
    annual_energy_kwh = (capacity_wh / 1000.0) * annual_cycles / 0.88  # 88% charging efficiency
    grid_co2_kg = annual_energy_kwh * grid_emission_factor
    blended_factor = (
        (renewable_share_pct / 100.0) * solar_emission_factor
        + (1.0 - renewable_share_pct / 100.0) * grid_emission_factor
    )
    green_co2_kg = annual_energy_kwh * blended_factor
    co2_saved_kg = max(0.0, grid_co2_kg - green_co2_kg)

    green_charging = {
        "annual_energy_kwh": round(annual_energy_kwh, 2),
        "grid_only_co2_kg": round(grid_co2_kg, 3),
        "renewable_scenario_co2_kg": round(green_co2_kg, 3),
        "estimated_annual_savings_kg": round(co2_saved_kg, 3),
        "assumptions": {
            "grid_emission_factor_kg_per_kwh": grid_emission_factor,
            "solar_emission_factor_kg_per_kwh": solar_emission_factor,
            "charging_efficiency_pct": 88.0,
            "renewable_share_pct": renewable_share_pct,
        },
        "recommendations": [
            "Schedule charging during peak solar generation hours (10:00–15:00) where local renewables are available.",
            "Use standard 5W–18W charging instead of ultra-fast charging when time permits to reduce thermal losses.",
            "Limit routine daily charge ceiling to 80–85% SOC to extend first-life cycle count.",
        ],
    }

    # E. Environmental Impact Analytics
    # Embodied carbon assumption: ~75 kg CO2e per kWh of cell capacity
    embodied_co2_kg = (capacity_wh / 1000.0) * 75.0
    reuse_avoided_co2_kg = embodied_co2_kg * 0.45 if soh_pct >= second_life_min_soh else 0.0
    recycling_avoided_co2_kg = embodied_co2_kg * 0.28

    environmental_impact = {
        "estimated_embodied_footprint_kg": round(embodied_co2_kg, 3),
        "reuse_vs_recycling": {
            "reuse_avoided_co2_kg": round(reuse_avoided_co2_kg, 3),
            "recycling_avoided_co2_kg": round(recycling_avoided_co2_kg, 3),
            "preferred_pathway": "Second-Life Reuse then Recycle" if soh_pct >= second_life_min_soh else "Direct Material Recycling",
        },
    }

    # Explainable Sustainability Scorecard (0–100) with explicit weights
    soh_score = min(100.0, max(0.0, soh_pct))
    green_score = min(100.0, max(0.0, renewable_share_pct))
    circularity_score = 90.0 if second_life_suitable else (80.0 if soh_pct >= second_life_max_soh else 65.0)
    thermal_care_score = 85.0  # Baseline advisory score

    indicators = [
        {"name": "Battery Health Retention (SOH)", "weight": 0.35, "score": round(soh_score, 1)},
        {"name": "Renewable Charging Share", "weight": 0.30, "score": round(green_score, 1)},
        {"name": "Circularity & Reuse Readiness", "weight": 0.20, "score": round(circularity_score, 1)},
        {"name": "Thermal & Charging Care", "weight": 0.15, "score": round(thermal_care_score, 1)},
    ]
    total_score = sum(ind["weight"] * ind["score"] for ind in indicators)

    return {
        "data_label": "Scenario-Based Estimate (Assumptions Documented)",
        "verified_measurement": False,
        "scorecard": {
            "total_score": round(total_score, 1),
            "grade": "A" if total_score >= 85 else "B" if total_score >= 70 else "C",
            "indicators": indicators,
            "methodology_note": (
                "Weighted linear composite score. All environmental figures are scenario estimates, "
                "not verified lifecycle audit measurements."
            ),
        },
        "second_life": second_life,
        "recycling": recycling,
        "lifecycle": lifecycle,
        "green_charging": green_charging,
        "environmental_impact": environmental_impact,
    }

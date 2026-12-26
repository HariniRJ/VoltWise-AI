import React, { useEffect, useState } from 'react';
import { FileText, Download, Settings, Database, BrainCircuit, Save } from 'lucide-react';
import DataBadge from '../components/DataBadge';
import { api } from '../services/api';

export default function ReportsSettings({ deviceStatus }) {
  const [settings, setSettings] = useState({
    polling_interval_s: 5,
    second_life_soh_min: 70,
    second_life_soh_max: 85,
    grid_emission_factor: 0.475,
    solar_emission_factor: 0.045,
  });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    try {
      await api.updateSettings({
        polling_interval_s: Number(settings.polling_interval_s),
        second_life_soh_min: Number(settings.second_life_soh_min),
        second_life_soh_max: Number(settings.second_life_soh_max),
        grid_emission_factor: Number(settings.grid_emission_factor),
        solar_emission_factor: Number(settings.solar_emission_factor),
      });
      setSavedMsg('Application settings saved to SQLite.');
    } catch {
      setSavedMsg('Failed to save settings.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Reports */}
      <div className="vw-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-[#214052] text-[#16C6B1]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F1F5F9]">Export Battery & Sustainability Reports</h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Download recorded ADB telemetry logs, device status, and scenario sustainability summaries.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={api.csvReportUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#214052] hover:bg-[#16C6B1]/20 text-[#A4F3E8] border border-[#16C6B1]/35 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
          <a
            href={api.pdfReportUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </a>
        </div>
      </div>

      {/* Settings + Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSave} className="vw-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#16C6B1]" />
            <h3 className="text-base font-semibold text-[#F1F5F9]">Application & Sustainability Settings</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="block">
              <span className="text-[#94A3B8]">ADB Poll Interval (s)</span>
              <input
                type="number"
                value={settings.polling_interval_s}
                onChange={(e) => setSettings({ ...settings, polling_interval_s: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">2nd-Life Min SOH (%)</span>
              <input
                type="number"
                value={settings.second_life_soh_min}
                onChange={(e) => setSettings({ ...settings, second_life_soh_min: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Grid Factor (kg CO₂e/kWh)</span>
              <input
                type="number"
                step="0.005"
                value={settings.grid_emission_factor}
                onChange={(e) => setSettings({ ...settings, grid_emission_factor: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Solar Factor (kg CO₂e/kWh)</span>
              <input
                type="number"
                step="0.005"
                value={settings.solar_emission_factor}
                onChange={(e) => setSettings({ ...settings, solar_emission_factor: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
          {savedMsg && <p className="text-xs text-[#A4F3E8]">{savedMsg}</p>}
        </form>

        {/* Data Sources & Model Information */}
        <div className="vw-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#16C6B1]" />
            <h3 className="text-base font-semibold text-[#F1F5F9]">Data Sources & Model Provenance</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#F1F5F9]">1. Android ADB USB Telemetry</span>
                <DataBadge type={deviceStatus?.connected ? 'live' : 'unsupported'} />
              </div>
              <p className="text-[#94A3B8]">
                Active Device: {deviceStatus?.connected ? `${deviceStatus.manufacturer} ${deviceStatus.model}` : 'None connected'}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#F1F5F9] flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-[#16C6B1]" />
                  <span>2. NASA Li-ion EV Benchmark Dataset</span>
                </span>
                <DataBadge type="prediction" />
              </div>
              <p className="text-[#94A3B8]">
                Used exclusively for Scikit-learn RandomForest (SOH) & XGBoost (RUL) benchmark training. Strictly separated from Android ADB telemetry.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

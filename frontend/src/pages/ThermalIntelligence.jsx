import React, { useEffect, useState } from 'react';
import { Thermometer, AlertTriangle, Save } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import DataBadge from '../components/DataBadge';
import { api } from '../services/api';

export default function ThermalIntelligence() {
  const [data, setData] = useState(null);
  const [warningTemp, setWarningTemp] = useState(38.0);
  const [criticalTemp, setCriticalTemp] = useState(43.0);
  const [savedMsg, setSavedMsg] = useState('');

  const loadThermal = async () => {
    try {
      const res = await api.getThermalStatus();
      setData(res);
      if (res.config) {
        setWarningTemp(res.config.warning_temp_c);
        setCriticalTemp(res.config.critical_temp_c);
      }
    } catch {
      // Backend offline
    }
  };

  useEffect(() => {
    loadThermal();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    try {
      await api.updateThermalConfig({
        warning_temp_c: Number(warningTemp),
        critical_temp_c: Number(criticalTemp),
      });
      setSavedMsg('Thresholds saved to SQLite.');
      await loadThermal();
    } catch {
      setSavedMsg('Failed to update thresholds.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Config + Current Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="vw-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-[#16C6B1]" />
            <h3 className="text-base font-semibold text-[#F1F5F9]">Configurable Thermal Alerts</h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block">
              <span className="text-[#94A3B8]">Warning Threshold (°C)</span>
              <input
                type="number"
                step="0.5"
                value={warningTemp}
                onChange={(e) => setWarningTemp(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Critical Threshold (°C)</span>
              <input
                type="number"
                step="0.5"
                value={criticalTemp}
                onChange={(e) => setCriticalTemp(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Alert Thresholds</span>
          </button>
          {savedMsg && <p className="text-xs text-[#A4F3E8]">{savedMsg}</p>}
        </form>

        {/* Temperature History Chart */}
        <div className="vw-card p-5 lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#F1F5F9]">Thermal Profile & Thresholds</h3>
              <p className="text-xs text-[#94A3B8]">
                {data?.current_temp_c != null
                  ? `Live ADB Temperature: ${data.current_temp_c} °C`
                  : 'No live USB device — displaying baseline/historical profile'}
              </p>
            </div>
            <DataBadge
              type={data?.current_temp_c != null ? 'live' : 'demo'}
              customLabel={data?.data_label}
            />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.history || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="timestamp" tickFormatter={(v) => (v?.length > 8 ? v.slice(11, 16) : v)} stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[20, 50]} stroke="#F59E0B" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1018', borderColor: 'rgba(245,158,11,0.4)', borderRadius: '0.5rem', fontSize: '12px' }} />
                <ReferenceLine y={Number(warningTemp)} stroke="#F59E0B" strokeDasharray="4 4" label={{ value: 'Warn', fill: '#F59E0B', fontSize: 10 }} />
                <ReferenceLine y={Number(criticalTemp)} stroke="#EF4444" strokeDasharray="4 4" label={{ value: 'Crit', fill: '#EF4444', fontSize: 10 }} />
                <Area type="monotone" dataKey="temperature_c" name="Temp (°C)" stroke="#F59E0B" strokeWidth={2} fill="url(#tempGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Anomalies & Safe Care */}
      <div className="vw-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h3 className="text-base font-semibold text-[#F1F5F9]">Detected Thermal Excursions & Care Guidance</h3>
        </div>
        {(data?.anomalies || []).length === 0 ? (
          <p className="text-xs text-[#94A3B8]">No observations exceeded your {warningTemp}°C warning threshold.</p>
        ) : (
          <div className="space-y-2">
            {data.anomalies.map((a, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs flex justify-between">
                <span className="text-amber-200">Temperature reached {a.temperature_c}°C ({a.status})</span>
                <span className="font-mono text-[#94A3B8]">{a.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

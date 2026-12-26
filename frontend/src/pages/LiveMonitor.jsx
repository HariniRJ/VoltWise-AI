import React, { useEffect, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Thermometer,
  Zap,
  Gauge,
  Clock,
  Pause,
  Play,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import DataBadge from '../components/DataBadge';
import { api } from '../services/api';

export default function LiveMonitor({ deviceStatus, liveData, liveTimestamp, onRefresh }) {
  const [autoPoll, setAutoPoll] = useState(true);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const res = await api.getTelemetryHistory(40);
      setHistory(res.records || []);
    } catch {
      // Backend offline or empty
    }
  };

  useEffect(() => {
    loadHistory();
  }, [liveTimestamp]);

  useEffect(() => {
    if (!autoPoll) return undefined;
    const timer = setInterval(() => {
      onRefresh?.();
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPoll, onRefresh]);

  const isConnected = deviceStatus?.connected && liveData;

  return (
    <div className="space-y-6">
      {/* Stream Controls */}
      <div className="vw-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Activity className="w-5 h-5 text-[#16C6B1]" />
          <div>
            <p className="text-sm font-medium text-[#F1F5F9]">
              {isConnected
                ? `Streaming Live ADB Telemetry (${deviceStatus.model || deviceStatus.serial})`
                : 'No Connected Android Device — Live Stream Paused'}
            </p>
            <p className="text-xs text-[#94A3B8] flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Last check: {liveTimestamp ? new Date(liveTimestamp).toLocaleTimeString() : 'Never'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <DataBadge type={isConnected ? 'live' : 'unsupported'} />
          <button
            type="button"
            onClick={() => setAutoPoll((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#214052] hover:bg-[#16C6B1]/20 text-[#A4F3E8] border border-[#16C6B1]/30 cursor-pointer"
          >
            {autoPoll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoPoll ? 'Pause 5s Poll' : 'Resume 5s Poll'}</span>
          </button>
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          title="Battery Percentage"
          value={isConnected && liveData.level != null ? `${liveData.level}%` : 'N/A'}
          subtitle={isConnected ? `Status: ${liveData.status} (${liveData.charging_source})` : 'Connect USB device'}
          icon={BatteryCharging}
          badgeType={isConnected && liveData.level != null ? 'live' : 'unsupported'}
          accent={isConnected}
        />
        <KpiCard
          title="Voltage"
          value={isConnected && liveData.voltage_v != null ? liveData.voltage_v.toFixed(3) : 'N/A'}
          unit={isConnected && liveData.voltage_v != null ? 'V' : ''}
          subtitle={isConnected && liveData.voltage_mv != null ? `${liveData.voltage_mv} mV` : 'Requires ADB connection'}
          icon={Zap}
          badgeType={isConnected && liveData.voltage_v != null ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Temperature"
          value={isConnected && liveData.temperature_c != null ? liveData.temperature_c.toFixed(1) : 'N/A'}
          unit={isConnected && liveData.temperature_c != null ? '°C' : ''}
          subtitle={isConnected ? `OEM Health: ${liveData.health_oem}` : 'Requires ADB connection'}
          icon={Thermometer}
          badgeType={isConnected && liveData.temperature_c != null ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Instant Current"
          value={isConnected && liveData.current_ma != null ? liveData.current_ma.toFixed(1) : 'Unsupported'}
          unit={isConnected && liveData.current_ma != null ? 'mA' : ''}
          subtitle="Read from sysfs current_now when kernel permits"
          icon={Gauge}
          badgeType={isConnected && liveData.current_ma != null ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Charge Counter"
          value={isConnected && liveData.charge_counter_mah != null ? liveData.charge_counter_mah.toFixed(0) : 'Unsupported'}
          unit={isConnected && liveData.charge_counter_mah != null ? 'mAh' : ''}
          subtitle="Read from sysfs charge_counter when exposed"
          icon={BatteryCharging}
          badgeType={isConnected && liveData.charge_counter_mah != null ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Technology"
          value={isConnected ? liveData.technology : 'N/A'}
          subtitle="Reported by Android BatteryService"
          icon={Activity}
          badgeType={isConnected ? 'live' : 'unsupported'}
        />
      </div>

      {/* Historical Telemetry Chart */}
      <div className="vw-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#F1F5F9]">Recorded ADB Telemetry History</h3>
            <p className="text-xs text-[#94A3B8]">
              Persisted SQLite observations from connected USB sessions
            </p>
          </div>
          <DataBadge type={history.length > 0 ? 'historical' : 'unsupported'} customLabel={history.length > 0 ? `${history.length} Observations` : 'No Recorded Observations Yet'} />
        </div>

        {history.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(v) => (v ? v.slice(11, 19) : '')}
                  stroke="#94A3B8"
                  fontSize={11}
                />
                <YAxis yAxisId="left" stroke="#16C6B1" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#F59E0B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1018',
                    borderColor: 'rgba(22,198,177,0.35)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Line yAxisId="left" type="monotone" dataKey="voltage_v" name="Voltage (V)" stroke="#16C6B1" dot={false} strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="temperature_c" name="Temp (°C)" stroke="#F59E0B" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="p-8 rounded-lg bg-[#0B1018]/60 border border-dashed border-slate-700 text-center text-sm text-[#94A3B8]">
            Connect an Android phone with USB Debugging enabled to start recording real-time telemetry observations.
          </div>
        )}
      </div>
    </div>
  );
}

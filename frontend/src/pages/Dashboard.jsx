import React from 'react';
import {
  BatteryCharging,
  Thermometer,
  HeartPulse,
  BrainCircuit,
  Leaf,
  AlertTriangle,
  Usb,
  Zap,
  ShieldAlert,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { Link } from 'react-router-dom';
import KpiCard from '../components/KpiCard';
import DataBadge from '../components/DataBadge';

const DEMO_VOLTAGE_TEMP_SERIES = [
  { time: '09:00', voltage: 3.92, temp: 29.4, soc: 62 },
  { time: '10:00', voltage: 4.08, temp: 31.8, soc: 76 },
  { time: '11:00', voltage: 4.21, temp: 33.2, soc: 88 },
  { time: '12:00', voltage: 4.18, temp: 31.5, soc: 84 },
  { time: '13:00', voltage: 4.06, temp: 30.1, soc: 74 },
  { time: '14:00', voltage: 3.98, temp: 29.6, soc: 68 },
  { time: '15:00', voltage: 3.89, temp: 28.9, soc: 59 },
];

const DEMO_SOH_TREND = [
  { month: 'Jul', soh: 96.2 },
  { month: 'Aug', soh: 95.6 },
  { month: 'Sep', soh: 94.9 },
  { month: 'Oct', soh: 94.2 },
  { month: 'Nov', soh: 93.7 },
  { month: 'Dec', soh: 93.1 },
];

const DEMO_ALERTS = [
  {
    id: 1,
    severity: 'warning',
    title: 'Elevated Charging Temperature Observed',
    detail: 'Peak cell temperature reached 38.4°C during fast-charge session (Demonstration Data).',
    time: '14:22',
  },
  {
    id: 2,
    severity: 'info',
    title: 'Optimal Charging Window Advisory',
    detail: 'Unplugging near 80–85% SOC can reduce high-voltage cathode stress.',
    time: '11:05',
  },
  {
    id: 3,
    severity: 'info',
    title: 'NASA EV Model Scope Notice',
    detail: 'EV RUL benchmark models are isolated from smartphone ADB telemetry.',
    time: '09:00',
  },
];

export default function Dashboard({ deviceStatus, liveData }) {
  const isConnected = deviceStatus?.connected;
  const batteryLevel = isConnected && liveData?.level != null ? `${liveData.level}%` : '78%';
  const batteryVoltage = isConnected && liveData?.voltage_v != null ? `${liveData.voltage_v.toFixed(2)}` : '4.08';
  const batteryTemp = isConnected && liveData?.temperature_c != null ? `${liveData.temperature_c.toFixed(1)}` : '31.4';
  const chargingStatus = isConnected && liveData?.status ? liveData.status : 'Discharging';
  const badgeForDevice = isConnected ? 'live' : 'demo';

  return (
    <div className="space-y-6">
      {/* Data Provenance Banner */}
      <div className="vw-card p-4 flex flex-wrap items-center justify-between gap-3 bg-[#182330]/90 border-[#16C6B1]/25">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#16C6B1]/15 flex items-center justify-center text-[#16C6B1]">
            <Usb className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#F1F5F9]">
              {isConnected
                ? `Active ADB Device: ${deviceStatus.manufacturer || ''} ${deviceStatus.model || deviceStatus.serial}`
                : 'No USB Android Device Connected — Showing Clearly Labelled Demonstration Data'}
            </p>
            <p className="text-xs text-[#94A3B8]">
              {isConnected
                ? 'Live device readings are streamed from Android Debug Bridge (ADB). AI & sustainability metrics remain clearly separated.'
                : 'Connect an Android phone with USB Debugging enabled on the Device Connection page to view live device readings.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DataBadge type={badgeForDevice} />
          <Link
            to="/device"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#214052] hover:bg-[#16C6B1]/20 text-[#A4F3E8] border border-[#16C6B1]/30 transition-colors"
          >
            <span>Manage Device</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="State of Charge"
          value={batteryLevel}
          subtitle={`Charging State: ${chargingStatus}`}
          icon={BatteryCharging}
          badgeType={badgeForDevice}
          accent
        />
        <KpiCard
          title="Cell Voltage & Temp"
          value={`${batteryVoltage} V`}
          unit={`/ ${batteryTemp} °C`}
          subtitle="Nominal Li-ion range: 3.6–4.35 V"
          icon={Thermometer}
          badgeType={badgeForDevice}
        />
        <KpiCard
          title="Estimated SOH"
          value="93.1%"
          subtitle="Model estimate (not OEM-verified)"
          icon={HeartPulse}
          badgeType="prediction"
          trend="-0.6% / mo"
        />
        <KpiCard
          title="EV Benchmark RUL"
          value="142"
          unit="cycles"
          subtitle="NASA EV dataset validation only"
          icon={BrainCircuit}
          badgeType="demo"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Voltage & Temperature Telemetry Chart */}
        <div className="vw-card p-5 lg:col-span-2 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#F1F5F9]">
                Voltage & Thermal Profile
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Intraday cell voltage (V) and battery temperature (°C)
              </p>
            </div>
            <DataBadge type="demo" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_VOLTAGE_TEMP_SERIES} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16C6B1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#16C6B1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis yAxisId="left" domain={[3.5, 4.4]} stroke="#16C6B1" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" domain={[24, 40]} stroke="#F59E0B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1018',
                    borderColor: 'rgba(22,198,177,0.35)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="voltage"
                  name="Voltage (V)"
                  stroke="#16C6B1"
                  strokeWidth={2}
                  fill="url(#tealGrad)"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="temp"
                  name="Temp (°C)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="url(#amberGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SOH Degradation Overview */}
        <div className="vw-card p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#F1F5F9]">
                SOH Trajectory
              </h3>
              <p className="text-xs text-[#94A3B8]">
                6-month estimated capacity retention
              </p>
            </div>
            <DataBadge type="demo" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_SOH_TREND} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[88, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1018',
                    borderColor: 'rgba(22,198,177,0.35)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="soh" name="SOH (%)" fill="#16C6B1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Alerts + Sustainability Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="vw-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#16C6B1]" />
              <h3 className="text-base font-semibold text-[#F1F5F9]">Recent Advisories & Alerts</h3>
            </div>
            <DataBadge type="demo" />
          </div>

          <div className="space-y-3">
            {DEMO_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 p-1.5 rounded-md ${
                      alert.severity === 'warning'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-[#16C6B1]/15 text-[#16C6B1]'
                    }`}
                  >
                    {alert.severity === 'warning' ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#F1F5F9]">{alert.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">{alert.detail}</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8] shrink-0">{alert.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sustainability Overview */}
        <div className="vw-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#16C6B1]" />
              <h3 className="text-base font-semibold text-[#F1F5F9]">Sustainability Intelligence Summary</h3>
            </div>
            <DataBadge type="scenario" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Explainable Scorecard</p>
              <p className="text-2xl font-semibold font-mono text-[#A4F3E8] mt-1">81 / 100</p>
              <p className="text-[11px] text-[#94A3B8] mt-1">Weighted longevity & green-charge index</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Lifecycle Stage</p>
              <p className="text-lg font-semibold text-[#F1F5F9] mt-1">First-Life Active</p>
              <p className="text-[11px] text-[#94A3B8] mt-1">Second-life threshold: 70–80% SOH</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Scenario Grid vs Solar</p>
              <p className="text-lg font-semibold font-mono text-[#16C6B1] mt-1">-68% CO₂e</p>
              <p className="text-[11px] text-[#94A3B8] mt-1">Under 85% renewable scenario assumption</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">End-of-Life Pathway</p>
              <p className="text-lg font-semibold text-[#F1F5F9] mt-1">Hydrometallurgical</p>
              <p className="text-[11px] text-[#94A3B8] mt-1">Li / Co / Ni recovery readiness</p>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              to="/sustainability"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16C6B1] hover:text-[#A4F3E8] transition-colors"
            >
              <span>Open 5 Sustainability Submodules</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

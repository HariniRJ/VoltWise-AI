import React from 'react';
import { HeartPulse, ShieldCheck, Info, TrendingDown } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import DataBadge from '../components/DataBadge';

const DEMO_HEALTH_HISTORY = [
  { cycle: '0', soh: 100.0 },
  { cycle: '50', soh: 98.4 },
  { cycle: '100', soh: 96.9 },
  { cycle: '150', soh: 95.3 },
  { cycle: '200', soh: 93.8 },
  { cycle: '250', soh: 92.4 },
];

export default function BatteryHealth({ deviceStatus, liveData }) {
  const isConnected = deviceStatus?.connected && liveData;
  const oemHealth = isConnected ? liveData.health_oem : 'Not Connected';
  const designCap = isConnected && liveData.design_capacity_mah ? `${liveData.design_capacity_mah} mAh` : 'Unsupported';
  const fullCap = isConnected && liveData.full_capacity_mah ? `${liveData.full_capacity_mah} mAh` : 'Unsupported';

  const ratioSoh =
    isConnected && liveData.design_capacity_mah && liveData.full_capacity_mah
      ? ((liveData.full_capacity_mah / liveData.design_capacity_mah) * 100).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* Distinction Banner */}
      <div className="vw-card p-4 border-[#16C6B1]/30 bg-[#182330]/90 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#16C6B1] shrink-0 mt-0.5" />
        <div className="text-xs text-[#94A3B8] space-y-1">
          <p className="text-sm font-medium text-[#F1F5F9]">
            Manufacturer-Reported Health vs. Model Estimates
          </p>
          <p>
            Android <code className="text-[#A4F3E8]">dumpsys battery</code> reports a coarse qualitative OEM flag
            (e.g., <em>Good</em>, <em>Overheat</em>). True quantitative State of Health (SOH %) requires
            either kernel-exposed <code className="text-[#A4F3E8]">charge_full / charge_full_design</code> counters or
            calibrated coulomb-counting / ML estimation.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="OEM Reported Health"
          value={oemHealth}
          subtitle="Qualitative Android BatteryService flag"
          icon={ShieldCheck}
          badgeType={isConnected ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Hardware Capacity SOH"
          value={ratioSoh ? `${ratioSoh}%` : 'Unavailable'}
          subtitle={ratioSoh ? 'Derived from sysfs full / design' : 'Kernel counters not exposed'}
          icon={HeartPulse}
          badgeType={ratioSoh ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Design Capacity"
          value={designCap}
          subtitle="Rated factory capacity"
          icon={TrendingDown}
          badgeType={isConnected && liveData.design_capacity_mah ? 'live' : 'unsupported'}
        />
        <KpiCard
          title="Full Charge Capacity"
          value={fullCap}
          subtitle="Current learned full capacity"
          icon={HeartPulse}
          badgeType={isConnected && liveData.full_capacity_mah ? 'live' : 'unsupported'}
        />
      </div>

      {/* Degradation Trend Chart */}
      <div className="vw-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#F1F5F9]">Reference Li-ion Degradation Curve</h3>
            <p className="text-xs text-[#94A3B8]">
              Illustrative capacity retention across 250 equivalent full cycles
            </p>
          </div>
          <DataBadge type="demo" />
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DEMO_HEALTH_HISTORY} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sohArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16C6B1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#16C6B1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="cycle" stroke="#94A3B8" fontSize={11} />
              <YAxis domain={[85, 100]} stroke="#16C6B1" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1018',
                  borderColor: 'rgba(22,198,177,0.35)',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="soh" name="SOH (%)" stroke="#16C6B1" strokeWidth={2} fill="url(#sohArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { BarChart3, Filter } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import DataBadge from '../components/DataBadge';
import KpiCard from '../components/KpiCard';
import { api } from '../services/api';

export default function BatteryAnalytics() {
  const [data, setData] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    api.getAnalytics(100).then(setData).catch(() => {});
  }, []);

  const series = (data?.series || []).filter((item) =>
    statusFilter === 'All' ? true : item.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="vw-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4 text-[#16C6B1]" />
          <span className="text-sm font-medium text-[#F1F5F9]">Filter Observations by Charging State:</span>
          <div className="flex items-center gap-1.5">
            {['All', 'Charging', 'Discharging'].map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setStatusFilter(state)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === state
                    ? 'bg-[#16C6B1] text-[#0B1018]'
                    : 'bg-[#0B1018] text-[#94A3B8] hover:text-[#F1F5F9] border border-slate-700/60'
                }`}
              >
                {state}
              </button>
            ))}
          </div>
        </div>
        <DataBadge type={data?.has_real_data ? 'historical' : 'demo'} customLabel={data?.data_label} />
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="Observed Samples"
          value={series.length}
          subtitle="Filtered telemetry points"
          icon={BarChart3}
          badgeType={data?.has_real_data ? 'historical' : 'demo'}
        />
        <KpiCard
          title="Mean Voltage"
          value={data?.summary?.avg_voltage_v ? `${data.summary.avg_voltage_v} V` : '—'}
          subtitle="Across recorded window"
          icon={BarChart3}
          badgeType={data?.has_real_data ? 'historical' : 'demo'}
        />
        <KpiCard
          title="Peak Temperature"
          value={data?.summary?.max_temp_c ? `${data.summary.max_temp_c} °C` : '—'}
          subtitle={`Mean: ${data?.summary?.avg_temp_c ?? '—'} °C`}
          icon={BarChart3}
          badgeType={data?.has_real_data ? 'historical' : 'demo'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="vw-card p-5 space-y-3">
          <h3 className="text-base font-semibold text-[#F1F5F9]">Voltage & Temperature Trends</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="timestamp" tickFormatter={(v) => (v?.length > 8 ? v.slice(11, 16) : v)} stroke="#94A3B8" fontSize={11} />
                <YAxis yAxisId="left" stroke="#16C6B1" fontSize={11} domain={['auto', 'auto']} />
                <YAxis yAxisId="right" orientation="right" stroke="#F59E0B" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1018', borderColor: 'rgba(22,198,177,0.35)', borderRadius: '0.5rem', fontSize: '12px' }} />
                <Line yAxisId="left" type="monotone" dataKey="voltage_v" name="Voltage (V)" stroke="#16C6B1" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="temperature_c" name="Temp (°C)" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vw-card p-5 space-y-3">
          <h3 className="text-base font-semibold text-[#F1F5F9]">State of Charge (SOC) Pattern</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="timestamp" tickFormatter={(v) => (v?.length > 8 ? v.slice(11, 16) : v)} stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1018', borderColor: 'rgba(22,198,177,0.35)', borderRadius: '0.5rem', fontSize: '12px' }} />
                <Bar dataKey="level" name="SOC (%)" fill="#16C6B1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import {
  Leaf,
  Recycle,
  RefreshCcw,
  Sun,
  BarChart3,
  BatteryCharging,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import DataBadge from '../components/DataBadge';
import { api } from '../services/api';

const SUBMODULES = [
  { id: 'second_life', label: 'A. Second-Life', icon: BatteryCharging },
  { id: 'recycling', label: 'B. Recycling', icon: Recycle },
  { id: 'lifecycle', label: 'C. Lifecycle', icon: RefreshCcw },
  { id: 'green_charging', label: 'D. Green Charging', icon: Sun },
  { id: 'impact', label: 'E. Impact Analytics', icon: BarChart3 },
];

export default function Sustainability() {
  const [activeTab, setActiveTab] = useState('second_life');
  const [params, setParams] = useState({
    soh_pct: 82,
    capacity_wh: 18.5,
    annual_cycles: 300,
    renewable_share_pct: 75,
    second_life_min_soh: 70,
    second_life_max_soh: 85,
    chemistry: 'NMC',
  });
  const [data, setData] = useState(null);

  const evaluate = async (payload = params) => {
    try {
      const res = await api.evaluateSustainability({
        ...payload,
        soh_pct: Number(payload.soh_pct),
        capacity_wh: Number(payload.capacity_wh),
        annual_cycles: Number(payload.annual_cycles),
        renewable_share_pct: Number(payload.renewable_share_pct),
        second_life_min_soh: Number(payload.second_life_min_soh),
        second_life_max_soh: Number(payload.second_life_max_soh),
      });
      setData(res);
    } catch {
      // Backend offline
    }
  };

  useEffect(() => {
    evaluate();
  }, []);

  const scorecard = data?.scorecard;

  return (
    <div className="space-y-6">
      {/* Disclaimer Banner */}
      <div className="vw-card p-4 border-emerald-500/30 bg-emerald-500/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Leaf className="w-5 h-5 text-[#16C6B1] shrink-0 mt-0.5" />
          <div className="text-xs text-[#94A3B8]">
            <p className="text-sm font-medium text-[#F1F5F9]">
              Scenario-Based Environmental & Circularity Modeling
            </p>
            <p>
              All carbon, material recovery, and second-life figures are scenario estimates under documented
              assumptions — never verified laboratory or lifecycle audit measurements.
            </p>
          </div>
        </div>
        <DataBadge type="scenario" />
      </div>

      {/* Top Grid: Explainable Scorecard + Interactive Scenario Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Explainable Sustainability Scorecard */}
        <div className="vw-card p-5 space-y-4 vw-card-glow">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">Explainable Scorecard</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#16C6B1]/20 text-[#A4F3E8] border border-[#16C6B1]/40">
              Grade {scorecard?.grade || '—'}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold font-mono text-[#16C6B1]">
              {scorecard?.total_score ?? '—'}
            </span>
            <span className="text-sm text-[#94A3B8]">/ 100</span>
          </div>

          <div className="space-y-2.5">
            {(scorecard?.indicators || []).map((ind) => (
              <div key={ind.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#F1F5F9]">{ind.name}</span>
                  <span className="font-mono text-[#A4F3E8]">
                    {ind.score} × {(ind.weight * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#0B1018] overflow-hidden">
                  <div
                    className="h-full bg-[#16C6B1] rounded-full transition-all"
                    style={{ width: `${ind.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#94A3B8]">{scorecard?.methodology_note}</p>
        </div>

        {/* Scenario Parameters */}
        <div className="vw-card p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#16C6B1]" />
              <h3 className="text-base font-semibold text-[#F1F5F9]">Scenario Assumptions</h3>
            </div>
            <button
              type="button"
              onClick={() => evaluate(params)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] cursor-pointer"
            >
              Recalculate Scenario
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <label className="block">
              <span className="text-[#94A3B8]">Battery SOH (%)</span>
              <input
                type="number"
                value={params.soh_pct}
                onChange={(e) => setParams({ ...params, soh_pct: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Pack Energy (Wh)</span>
              <input
                type="number"
                step="0.5"
                value={params.capacity_wh}
                onChange={(e) => setParams({ ...params, capacity_wh: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Renewable Share (%)</span>
              <input
                type="number"
                value={params.renewable_share_pct}
                onChange={(e) => setParams({ ...params, renewable_share_pct: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">2nd-Life Min SOH (%)</span>
              <input
                type="number"
                value={params.second_life_min_soh}
                onChange={(e) => setParams({ ...params, second_life_min_soh: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">2nd-Life Max SOH (%)</span>
              <input
                type="number"
                value={params.second_life_max_soh}
                onChange={(e) => setParams({ ...params, second_life_max_soh: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Assumed Chemistry</span>
              <select
                value={params.chemistry}
                onChange={(e) => setParams({ ...params, chemistry: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9]"
              >
                <option value="NMC">NMC (LiNiMnCoO₂)</option>
                <option value="LCO">LCO (LiCoO₂ Phone)</option>
                <option value="LFP">LFP (LiFePO₄)</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Submodule Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-700/50 pb-3">
        {SUBMODULES.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#214052] text-[#A4F3E8] border border-[#16C6B1]/40'
                  : 'bg-[#182330] text-[#94A3B8] hover:text-[#F1F5F9] border border-slate-700/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Submodule Content */}
      {data && activeTab === 'second_life' && (
        <div className="vw-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">A. Second-Life Battery Intelligence</h3>
            <DataBadge type="scenario" />
          </div>
          <p className="text-sm font-medium text-[#A4F3E8]">{data.second_life.status}</p>
          <p className="text-xs text-[#94A3B8]">{data.second_life.assessment_note}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data.second_life.target_applications.map((app) => (
              <div key={app.name} className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
                <p className="text-xs font-medium text-[#F1F5F9]">{app.name}</p>
                <p className="text-xs text-[#16C6B1] mt-1">Suitability: {app.fit}</p>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{data.second_life.safety_disclaimer}</span>
          </div>
        </div>
      )}

      {data && activeTab === 'recycling' && (
        <div className="vw-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">B. Battery Recycling Intelligence</h3>
            <DataBadge type="scenario" customLabel={`Assumed: ${data.recycling.chemistry_assumption} (${data.recycling.estimated_cell_mass_kg} kg)`} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[#94A3B8] border-b border-slate-700/50">
                <tr>
                  <th className="py-2 pr-4">Material</th>
                  <th className="py-2 pr-4">Est. Content (g)</th>
                  <th className="py-2 pr-4">Recoverable (g)</th>
                  <th className="py-2 pr-4">Assumed Recovery Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {data.recycling.recoverable_materials.map((m) => (
                  <tr key={m.material}>
                    <td className="py-2 pr-4 font-sans text-[#F1F5F9]">{m.material}</td>
                    <td className="py-2 pr-4 text-[#94A3B8]">{m.estimated_content_g}</td>
                    <td className="py-2 pr-4 text-[#16C6B1]">{m.recoverable_g}</td>
                    <td className="py-2 pr-4 text-[#A4F3E8]">{m.assumed_recovery_rate_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-1.5 text-xs text-[#94A3B8] list-disc pl-5">
            {data.recycling.guidance.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </div>
      )}

      {data && activeTab === 'lifecycle' && (
        <div className="vw-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">C. Circular Economy Lifecycle Tracking</h3>
            <DataBadge type="scenario" customLabel={data.lifecycle.current_stage} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {data.lifecycle.stages.map((st) => (
              <div
                key={st.stage}
                className={`p-4 rounded-lg border ${
                  st.status === 'active'
                    ? 'bg-[#214052] border-[#16C6B1]/50'
                    : st.status === 'completed'
                    ? 'bg-[#0B1018]/80 border-[#16C6B1]/25'
                    : 'bg-[#0B1018]/50 border-slate-700/40 opacity-75'
                }`}
              >
                <p className="text-xs font-semibold text-[#F1F5F9]">{st.stage}</p>
                <p className="text-xs font-mono text-[#A4F3E8] mt-1">SOH: {st.soh_range}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#94A3B8] mt-2">{st.status}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data && activeTab === 'green_charging' && (
        <div className="vw-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">D. Green Charging Intelligence</h3>
            <DataBadge type="scenario" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Grid-Only Annual CO₂e</p>
              <p className="text-xl font-mono font-semibold text-[#F1F5F9] mt-1">{data.green_charging.grid_only_co2_kg} kg</p>
            </div>
            <div className="p-4 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Renewable Scenario CO₂e</p>
              <p className="text-xl font-mono font-semibold text-[#16C6B1] mt-1">{data.green_charging.renewable_scenario_co2_kg} kg</p>
            </div>
            <div className="p-4 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
              <p className="text-xs text-[#94A3B8]">Est. Annual Savings</p>
              <p className="text-xl font-mono font-semibold text-[#A4F3E8] mt-1">{data.green_charging.estimated_annual_savings_kg} kg</p>
            </div>
          </div>
          <ul className="space-y-1.5 text-xs text-[#94A3B8] list-disc pl-5">
            {data.green_charging.recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}

      {data && activeTab === 'impact' && (
        <div className="vw-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">E. Environmental Impact Analytics (Reuse vs. Recycling)</h3>
            <DataBadge type="scenario" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { pathway: 'Embodied Footprint', co2: data.environmental_impact.estimated_embodied_footprint_kg },
                  { pathway: '2nd-Life Reuse Avoided', co2: data.environmental_impact.reuse_vs_recycling.reuse_avoided_co2_kg },
                  { pathway: 'Recycling Avoided', co2: data.environmental_impact.reuse_vs_recycling.recycling_avoided_co2_kg },
                ]}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="pathway" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#16C6B1" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1018', borderColor: 'rgba(22,198,177,0.35)', borderRadius: '0.5rem', fontSize: '12px' }} />
                <Bar dataKey="co2" name="kg CO₂e" fill="#16C6B1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-[#A4F3E8]">
            Recommended Pathway: {data.environmental_impact.reuse_vs_recycling.preferred_pathway}
          </p>
        </div>
      )}
    </div>
  );
}

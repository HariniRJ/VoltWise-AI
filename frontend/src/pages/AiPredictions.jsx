import React, { useEffect, useState } from 'react';
import { BrainCircuit, Play, AlertTriangle, CheckCircle2, History } from 'lucide-react';
import DataBadge from '../components/DataBadge';
import KpiCard from '../components/KpiCard';
import { api } from '../services/api';

export default function AiPredictions() {
  const [form, setForm] = useState({
    cycles: 85,
    avg_temp_c: 32.0,
    discharge_current_a: 2.1,
    internal_res_mohm: 76.0,
  });
  const [result, setResult] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadMeta = async () => {
    try {
      const [info, hist] = await Promise.all([api.getModelInfo(), api.getPredictionHistory()]);
      setModelInfo(info);
      setHistory(hist.records || []);
    } catch {
      // Backend unreachable
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.runPrediction({
        cycles: Number(form.cycles),
        avg_temp_c: Number(form.avg_temp_c),
        discharge_current_a: Number(form.discharge_current_a),
        internal_res_mohm: Number(form.internal_res_mohm),
      });
      setResult(res);
      await loadMeta();
    } finally {
      setLoading(false);
    }
  };

  const metrics = result?.model_metrics || modelInfo?.metrics;

  return (
    <div className="space-y-6">
      {/* Dataset Separation Warning */}
      <div className="vw-card p-4 border-amber-500/35 bg-amber-500/5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-[#94A3B8] space-y-1">
          <p className="text-sm font-medium text-amber-300">
            Strict Dataset Separation Policy (NASA EV Benchmark vs. Android ADB)
          </p>
          <p>
            The RandomForest (SOH) and XGBoost (RUL) models below are trained exclusively on NASA-style
            18650 EV lithium-ion benchmark profiles. They are NOT applied directly to raw Android smartphone
            ADB readings without domain-specific cycle calibration.
          </p>
        </div>
      </div>

      {/* Input Form + Output */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handlePredict} className="vw-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F1F5F9]">EV Benchmark Inference</h3>
            <DataBadge type="prediction" />
          </div>

          <div className="space-y-3 text-xs">
            <label className="block">
              <span className="text-[#94A3B8]">Equivalent Full Cycles (5–220)</span>
              <input
                type="number"
                step="1"
                value={form.cycles}
                onChange={(e) => setForm({ ...form, cycles: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Average Cell Temperature (°C)</span>
              <input
                type="number"
                step="0.1"
                value={form.avg_temp_c}
                onChange={(e) => setForm({ ...form, avg_temp_c: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Discharge Current (A)</span>
              <input
                type="number"
                step="0.1"
                value={form.discharge_current_a}
                onChange={(e) => setForm({ ...form, discharge_current_a: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
            <label className="block">
              <span className="text-[#94A3B8]">Internal Resistance Proxy (mΩ)</span>
              <input
                type="number"
                step="0.5"
                value={form.internal_res_mohm}
                onChange={(e) => setForm({ ...form, internal_res_mohm: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-[#0B1018] border border-slate-700 text-[#F1F5F9] font-mono focus:outline-none focus:border-[#16C6B1]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{loading ? 'Running Models...' : 'Run SOH & RUL Prediction'}</span>
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              title="Predicted SOH"
              value={result ? `${result.predicted_soh_pct}%` : '—'}
              subtitle={result ? `±${result.soh_uncertainty_pct}% (95% tree spread)` : 'Run inference to compute'}
              icon={BrainCircuit}
              badgeType="prediction"
              accent={Boolean(result)}
            />
            <KpiCard
              title="Predicted RUL"
              value={result ? result.predicted_rul_cycles : '—'}
              unit={result ? 'cycles' : ''}
              subtitle="XGBoost EV benchmark estimate"
              icon={CheckCircle2}
              badgeType="prediction"
            />
            <KpiCard
              title="Model Confidence"
              value={result ? `${result.confidence_score}%` : '—'}
              subtitle="Bounds & ensemble variance adjusted"
              icon={BrainCircuit}
              badgeType="prediction"
            />
          </div>

          {/* Model Evaluation Metrics */}
          {metrics && (
            <div className="vw-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#F1F5F9]">Held-Out Validation Metrics</h4>
                <DataBadge type="demo" customLabel={`${metrics.training_samples} Train / ${metrics.validation_samples} Val`} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 space-y-1">
                  <p className="font-medium text-[#A4F3E8]">{metrics.soh_model.algorithm}</p>
                  <p className="text-[#94A3B8]">
                    MAE: <span className="font-mono text-[#F1F5F9]">{metrics.soh_model.mae_pct}%</span> ·
                    RMSE: <span className="font-mono text-[#F1F5F9]">{metrics.soh_model.rmse_pct}%</span> ·
                    R²: <span className="font-mono text-[#F1F5F9]">{metrics.soh_model.r2}</span>
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 space-y-1">
                  <p className="font-medium text-[#A4F3E8]">{metrics.rul_model.algorithm}</p>
                  <p className="text-[#94A3B8]">
                    MAE: <span className="font-mono text-[#F1F5F9]">{metrics.rul_model.mae_cycles} cyc</span> ·
                    RMSE: <span className="font-mono text-[#F1F5F9]">{metrics.rul_model.rmse_cycles} cyc</span> ·
                    R²: <span className="font-mono text-[#F1F5F9]">{metrics.rul_model.r2}</span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prediction History */}
      <div className="vw-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#16C6B1]" />
          <h3 className="text-base font-semibold text-[#F1F5F9]">Prediction Run History</h3>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">No prediction runs logged yet. Submit parameters above to record a run.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[#94A3B8] border-b border-slate-700/50">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2 pr-4">Scope</th>
                  <th className="py-2 pr-4">SOH (%)</th>
                  <th className="py-2 pr-4">RUL (cycles)</th>
                  <th className="py-2 pr-4">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {history.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-4 text-[#94A3B8]">{row.timestamp.slice(0, 19)}</td>
                    <td className="py-2 pr-4 font-sans text-[#F1F5F9]">{row.model_name}</td>
                    <td className="py-2 pr-4 font-sans text-[#A4F3E8]">{row.dataset_scope}</td>
                    <td className="py-2 pr-4 text-[#F1F5F9]">{row.predicted_soh}%</td>
                    <td className="py-2 pr-4 text-[#F1F5F9]">{row.predicted_rul_cycles}</td>
                    <td className="py-2 pr-4 text-[#16C6B1]">{row.confidence_score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

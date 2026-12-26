import React, { useEffect, useState } from 'react';
import { Zap, ShieldCheck, AlertCircle, BatteryCharging } from 'lucide-react';
import DataBadge from '../components/DataBadge';
import KpiCard from '../components/KpiCard';
import { api } from '../services/api';

export default function SmartCharging() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getSmartCharging().then(setData).catch(() => {});
  }, []);

  const snap = data?.current_snapshot;
  const sourceBadge = data?.source_type === 'live_adb' ? 'live' : 'demo';

  return (
    <div className="space-y-6">
      {/* Advisory Notice */}
      <div className="vw-card p-4 border-[#16C6B1]/35 bg-[#182330]/90 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#16C6B1] shrink-0 mt-0.5" />
        <div className="text-xs text-[#94A3B8]">
          <p className="text-sm font-medium text-[#F1F5F9]">Advisory-Only Smart Charging Intelligence</p>
          <p className="mt-0.5">
            VoltWise AI provides evidence-based longevity guidance and never modifies Android kernel charging
            registers or bypasses OEM power management.
          </p>
        </div>
      </div>

      {/* Current Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="Current SOC"
          value={snap ? `${snap.level}%` : '—'}
          subtitle="Optimal daily target: 20%–80%"
          icon={BatteryCharging}
          badgeType={sourceBadge}
        />
        <KpiCard
          title="Charging State"
          value={snap ? snap.status : '—'}
          subtitle="Observed power state"
          icon={Zap}
          badgeType={sourceBadge}
        />
        <KpiCard
          title="Thermal Headroom"
          value={snap ? `${snap.temperature_c} °C` : '—'}
          subtitle="Recommended ceiling: < 38.0 °C"
          icon={AlertCircle}
          badgeType={sourceBadge}
        />
      </div>

      {/* Recommendations */}
      <div className="vw-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#F1F5F9]">Longevity & Charging Recommendations</h3>
          <DataBadge type={sourceBadge} />
        </div>

        <div className="space-y-3">
          {(data?.recommendations || []).map((rec) => (
            <div
              key={rec.id}
              className={`p-4 rounded-lg border ${
                rec.priority === 'high'
                  ? 'bg-amber-500/10 border-amber-500/35'
                  : 'bg-[#0B1018]/70 border-slate-700/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium text-[#F1F5F9]">{rec.title}</h4>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                    rec.priority === 'high'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-[#16C6B1]/15 text-[#A4F3E8]'
                  }`}
                >
                  {rec.priority === 'high' ? 'Action Suggested' : 'Advisory'}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] mt-1">{rec.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

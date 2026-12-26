import React from 'react';
import DataBadge from './DataBadge';

export default function KpiCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  badgeType,
  badgeLabel,
  accent = false,
  trend,
}) {
  return (
    <div className={`vw-card p-5 flex flex-col justify-between gap-3 ${accent ? 'vw-card-glow border-[#16C6B1]/30' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-9 h-9 rounded-lg bg-[#214052]/80 border border-[#16C6B1]/20 flex items-center justify-center text-[#16C6B1] shrink-0">
              <Icon className="w-4.5 h-4.5" />
            </div>
          )}
          <span className="text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
            {title}
          </span>
        </div>
        {badgeType && <DataBadge type={badgeType} customLabel={badgeLabel} />}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight text-[#F1F5F9] font-mono">
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-[#94A3B8]">{unit}</span>}
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <span>{subtitle}</span>
          {trend && (
            <span className="font-mono text-[#A4F3E8]">{trend}</span>
          )}
        </div>
      )}
    </div>
  );
}

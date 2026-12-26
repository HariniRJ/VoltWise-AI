import React from 'react';

const BADGE_STYLES = {
  live: {
    label: 'Live Device Reading',
    classes: 'bg-[#16C6B1]/15 text-[#A4F3E8] border-[#16C6B1]/40',
    dot: 'bg-[#16C6B1]',
  },
  historical: {
    label: 'Historical Observation',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    dot: 'bg-sky-400',
  },
  prediction: {
    label: 'AI Prediction',
    classes: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
    dot: 'bg-violet-400',
  },
  demo: {
    label: 'Demonstration Data',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    dot: 'bg-amber-400',
  },
  scenario: {
    label: 'Scenario-Based Estimate',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    dot: 'bg-emerald-400',
  },
  unsupported: {
    label: 'Unsupported / Unavailable',
    classes: 'bg-slate-500/15 text-[#94A3B8] border-slate-500/30',
    dot: 'bg-slate-400',
  },
};

export default function DataBadge({ type = 'demo', customLabel, className = '' }) {
  const style = BADGE_STYLES[type] || BADGE_STYLES.demo;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border tracking-wide ${style.classes} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {customLabel || style.label}
    </span>
  );
}

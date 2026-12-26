import React from 'react';
import DataBadge from '../components/DataBadge';

export default function PlaceholderPage({ title, description }) {
  return (
    <div className="vw-card p-8 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-[#F1F5F9]">{title}</h3>
        <DataBadge type="demo" customLabel="Module Ready for Integration" />
      </div>
      <p className="text-sm text-[#94A3B8] max-w-2xl">{description}</p>
    </div>
  );
}

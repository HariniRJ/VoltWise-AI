import React from 'react';
import { RefreshCw, Usb } from 'lucide-react';

export default function Header({ title, subtitle, deviceStatus, onRefresh, isRefreshing }) {
  const isConnected = deviceStatus?.connected;

  return (
    <header className="sticky top-0 z-20 bg-[#0B1018]/90 backdrop-blur-md border-b border-slate-700/40 px-6 py-4 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">{title}</h2>
        {subtitle && <p className="text-xs text-[#94A3B8] mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
            isConnected
              ? 'bg-[#16C6B1]/10 border-[#16C6B1]/35 text-[#A4F3E8]'
              : 'bg-[#182330] border-slate-700/60 text-[#94A3B8]'
          }`}
        >
          <Usb className="w-3.5 h-3.5" />
          <span>
            {isConnected
              ? `Connected: ${deviceStatus.model || deviceStatus.serial}`
              : 'ADB: Disconnected'}
          </span>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#182330] hover:bg-[#214052] text-[#F1F5F9] border border-slate-700/60 hover:border-[#16C6B1]/40 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#16C6B1] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        )}
      </div>
    </header>
  );
}

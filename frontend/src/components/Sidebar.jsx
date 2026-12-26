import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Usb,
  Activity,
  HeartPulse,
  BrainCircuit,
  BarChart3,
  Zap,
  Thermometer,
  Leaf,
  FileText,
  BatteryCharging,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/device', label: 'Device Connection', icon: Usb },
  { path: '/live', label: 'Live Battery Monitor', icon: Activity },
  { path: '/health', label: 'Battery Health', icon: HeartPulse },
  { path: '/predictions', label: 'AI Predictions', icon: BrainCircuit },
  { path: '/analytics', label: 'Battery Analytics', icon: BarChart3 },
  { path: '/charging', label: 'Smart Charging', icon: Zap },
  { path: '/thermal', label: 'Thermal Intelligence', icon: Thermometer },
  { path: '/sustainability', label: 'Sustainability', icon: Leaf },
  { path: '/reports', label: 'Reports & Settings', icon: FileText },
];

export default function Sidebar({ deviceStatus }) {
  const isConnected = deviceStatus?.connected;

  return (
    <aside className="w-64 shrink-0 bg-[#182330] border-r border-slate-700/40 flex flex-col h-screen sticky top-0">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-slate-700/40 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#16C6B1]/15 border border-[#16C6B1]/40 flex items-center justify-center text-[#16C6B1] shadow-[0_0_15px_-3px_rgba(22,198,177,0.4)]">
          <BatteryCharging className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-[#F1F5F9] leading-tight">
            VoltWise <span className="text-[#16C6B1]">AI</span>
          </h1>
          <p className="text-[11px] text-[#94A3B8] tracking-wide">
            Battery & Sustainability
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#214052] text-[#A4F3E8] border border-[#16C6B1]/35 shadow-[0_0_14px_-6px_rgba(22,198,177,0.5)]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#214052]/40 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Device Status Pill */}
      <div className="p-4 border-t border-slate-700/40">
        <div className="rounded-lg bg-[#0B1018]/80 border border-slate-700/50 p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-medium">
              ADB Device
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-[#16C6B1] shadow-[0_0_8px_#16C6B1]' : 'bg-slate-500'
              }`}
            />
          </div>
          <p className="text-xs font-medium text-[#F1F5F9] truncate">
            {isConnected
              ? `${deviceStatus.manufacturer || ''} ${deviceStatus.model || 'Android Device'}`.trim()
              : 'No USB device connected'}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-0.5 truncate">
            {isConnected ? `Status: ${deviceStatus.state}` : 'Connect via USB Debugging'}
          </p>
        </div>
      </div>
    </aside>
  );
}

import React from 'react';
import {
  Usb,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Terminal,
  Info,
} from 'lucide-react';
import DataBadge from '../components/DataBadge';

const USB_STEPS = [
  'Open Settings → About Phone on your Android device and tap "Build Number" 7 times to enable Developer Options.',
  'Navigate to Settings → System → Developer Options and enable "USB Debugging".',
  'Connect the phone to your Windows 11 PC using a data-capable USB cable (avoid charge-only cables).',
  'When the "Allow USB debugging?" RSA fingerprint prompt appears on the phone, tap "Always allow from this computer" and OK.',
  'Ensure Android SDK Platform-Tools (adb.exe) is installed and added to Windows PATH (or located in %LOCALAPPDATA%\\Android\\Sdk\\platform-tools).',
];

export default function DeviceConnection({ deviceStatus, liveData, onRefresh, isRefreshing }) {
  const state = deviceStatus?.state || 'disconnected';
  const isConnected = deviceStatus?.connected;
  const supported = liveData?.supported_metrics || {};

  const statusConfig = {
    connected: {
      label: 'Connected & Authorized',
      color: 'text-[#16C6B1]',
      bg: 'bg-[#16C6B1]/15 border-[#16C6B1]/40',
      icon: CheckCircle2,
    },
    unauthorized: {
      label: 'Unauthorized USB Debugging',
      color: 'text-amber-400',
      bg: 'bg-amber-500/15 border-amber-500/40',
      icon: ShieldAlert,
    },
    adb_missing: {
      label: 'ADB Executable Not Found',
      color: 'text-rose-400',
      bg: 'bg-rose-500/15 border-rose-500/40',
      icon: XCircle,
    },
    disconnected: {
      label: 'No Device Connected',
      color: 'text-[#94A3B8]',
      bg: 'bg-slate-700/30 border-slate-600/40',
      icon: Usb,
    },
    error: {
      label: 'ADB Communication Error',
      color: 'text-rose-400',
      bg: 'bg-rose-500/15 border-rose-500/40',
      icon: XCircle,
    },
  };

  const current = statusConfig[state] || statusConfig.disconnected;
  const StatusIcon = current.icon;

  return (
    <div className="space-y-6">
      {/* Connection Status Card */}
      <div className="vw-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl border ${current.bg} ${current.color}`}>
            <StatusIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-semibold text-[#F1F5F9]">{current.label}</h3>
              <DataBadge
                type={isConnected ? 'live' : 'unsupported'}
                customLabel={isConnected ? 'Real ADB Hardware Link' : 'No Fabricated Readings'}
              />
            </div>
            <p className="text-sm text-[#94A3B8] mt-1">
              {deviceStatus?.message || 'Scan USB ports via Android Debug Bridge (ADB) to detect attached phones.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#16C6B1] hover:bg-[#16C6B1]/90 text-[#0B1018] transition-colors disabled:opacity-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Scan ADB Devices</span>
        </button>
      </div>

      {/* Device Details + Supported Battery Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="vw-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#16C6B1]" />
            <h3 className="text-base font-semibold text-[#F1F5F9]">Detected Device Profile</h3>
          </div>

          {isConnected ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
                <p className="text-xs text-[#94A3B8]">Manufacturer</p>
                <p className="text-sm font-medium text-[#F1F5F9] mt-1">{deviceStatus.manufacturer || 'Unavailable'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
                <p className="text-xs text-[#94A3B8]">Model</p>
                <p className="text-sm font-medium text-[#F1F5F9] mt-1">{deviceStatus.model || 'Unavailable'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
                <p className="text-xs text-[#94A3B8]">Serial ID</p>
                <p className="text-sm font-mono text-[#A4F3E8] mt-1 truncate">{deviceStatus.serial}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0B1018]/70 border border-slate-700/50">
                <p className="text-xs text-[#94A3B8]">Android OS</p>
                <p className="text-sm font-medium text-[#F1F5F9] mt-1">
                  {deviceStatus.android_version ? `Android ${deviceStatus.android_version}` : 'Unavailable'}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-lg bg-[#0B1018]/60 border border-dashed border-slate-700 text-center space-y-2">
              <p className="text-sm text-[#F1F5F9] font-medium">No Authorized Device Attached</p>
              <p className="text-xs text-[#94A3B8]">
                VoltWise AI strictly refuses to synthesize fake device profiles or live battery readings.
              </p>
            </div>
          )}
        </div>

        {/* Supported Battery Metrics */}
        <div className="vw-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#16C6B1]" />
              <h3 className="text-base font-semibold text-[#F1F5F9]">Supported Battery Telemetry</h3>
            </div>
            <DataBadge type={isConnected ? 'live' : 'unsupported'} />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              { key: 'level', label: 'State of Charge (%)' },
              { key: 'voltage', label: 'Cell Voltage (V)' },
              { key: 'temperature', label: 'Cell Temperature (°C)' },
              { key: 'current_ma', label: 'Instant Current (mA)' },
              { key: 'charge_counter_mah', label: 'Charge Counter (mAh)' },
              { key: 'design_capacity_mah', label: 'Design Capacity (mAh)' },
            ].map((item) => {
              const isSup = isConnected && supported[item.key];
              return (
                <div
                  key={item.key}
                  className="p-3 rounded-lg bg-[#0B1018]/70 border border-slate-700/50 flex items-center justify-between"
                >
                  <span className="text-[#F1F5F9]">{item.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      !isConnected
                        ? 'bg-slate-700/40 text-[#94A3B8]'
                        : isSup
                        ? 'bg-[#16C6B1]/15 text-[#A4F3E8]'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {!isConnected ? 'Waiting' : isSup ? 'Supported' : 'Unsupported'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Windows 11 USB Debugging Instructions */}
      <div className="vw-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#16C6B1]" />
          <h3 className="text-base font-semibold text-[#F1F5F9]">Windows 11 USB Debugging Setup Guide</h3>
        </div>
        <ol className="space-y-2.5 text-sm text-[#94A3B8]">
          {USB_STEPS.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-[#214052] text-[#A4F3E8] text-xs font-mono flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

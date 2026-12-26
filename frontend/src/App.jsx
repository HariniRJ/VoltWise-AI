import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DeviceConnection from './pages/DeviceConnection';
import LiveMonitor from './pages/LiveMonitor';
import BatteryHealth from './pages/BatteryHealth';
import AiPredictions from './pages/AiPredictions';
import BatteryAnalytics from './pages/BatteryAnalytics';
import SmartCharging from './pages/SmartCharging';
import ThermalIntelligence from './pages/ThermalIntelligence';
import Sustainability from './pages/Sustainability';
import ReportsSettings from './pages/ReportsSettings';
import { api } from './services/api';

const PAGE_META = {
  '/': {
    title: 'Executive Battery Dashboard',
    subtitle: 'Unified telemetry overview, health summary, advisories & sustainability intelligence',
  },
  '/device': {
    title: 'Device Connection (ADB)',
    subtitle: 'USB-connected Android detection, authorization status & supported metrics',
  },
  '/live': {
    title: 'Live Battery Monitor',
    subtitle: 'Real-time ADB battery telemetry stream & historical observation charts',
  },
  '/health': {
    title: 'Battery Health & Degradation',
    subtitle: 'State of Health (SOH), capacity retention & OEM vs model estimate distinction',
  },
  '/predictions': {
    title: 'AI Predictions & Model Evaluation',
    subtitle: 'Scikit-learn & XGBoost SOH/RUL forecasts with confidence & dataset separation',
  },
  '/analytics': {
    title: 'Battery Analytics',
    subtitle: 'Voltage, temperature, charging pattern comparisons & interactive filters',
  },
  '/charging': {
    title: 'Smart Charging Intelligence',
    subtitle: 'Advisory charging behaviour analysis & battery longevity recommendations',
  },
  '/thermal': {
    title: 'Thermal Intelligence',
    subtitle: 'Cell temperature monitoring, configurable thresholds & anomaly detection',
  },
  '/sustainability': {
    title: 'Sustainability Intelligence',
    subtitle: 'Second-life, recycling, lifecycle tracking, green charging & environmental impact',
  },
  '/reports': {
    title: 'Reports & Settings',
    subtitle: 'CSV/PDF battery report exports, model metadata & data source documentation',
  },
};

function AppShell() {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  const [deviceStatus, setDeviceStatus] = useState({
    connected: false,
    state: 'disconnected',
    serial: null,
    manufacturer: null,
    model: null,
    message: 'Checking ADB device status...',
  });
  const [liveData, setLiveData] = useState(null);
  const [liveTimestamp, setLiveTimestamp] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshDeviceAndTelemetry = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const detect = await api.detectDevices();
      setDeviceStatus(detect);
      if (detect.connected) {
        const live = await api.getLiveTelemetry(true);
        setLiveData(live.telemetry || null);
        setLiveTimestamp(live.timestamp);
      } else {
        setLiveData(null);
        setLiveTimestamp(new Date().toISOString());
      }
    } catch {
      setDeviceStatus((prev) => ({
        ...prev,
        connected: false,
        state: 'disconnected',
        message: 'Backend API not reachable on port 8000. Start FastAPI to enable ADB detection.',
      }));
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshDeviceAndTelemetry();
  }, [refreshDeviceAndTelemetry]);

  return (
    <Layout
      title={meta.title}
      subtitle={meta.subtitle}
      deviceStatus={deviceStatus}
      onRefresh={refreshDeviceAndTelemetry}
      isRefreshing={isRefreshing}
    >
      <Routes>
        <Route path="/" element={<Dashboard deviceStatus={deviceStatus} liveData={liveData} />} />
        <Route
          path="/device"
          element={
            <DeviceConnection
              deviceStatus={deviceStatus}
              liveData={liveData}
              onRefresh={refreshDeviceAndTelemetry}
              isRefreshing={isRefreshing}
            />
          }
        />
        <Route
          path="/live"
          element={
            <LiveMonitor
              deviceStatus={deviceStatus}
              liveData={liveData}
              liveTimestamp={liveTimestamp}
              onRefresh={refreshDeviceAndTelemetry}
            />
          }
        />
        <Route path="/health" element={<BatteryHealth deviceStatus={deviceStatus} liveData={liveData} />} />
        <Route path="/predictions" element={<AiPredictions />} />
        <Route path="/analytics" element={<BatteryAnalytics />} />
        <Route path="/charging" element={<SmartCharging />} />
        <Route path="/thermal" element={<ThermalIntelligence />} />
        <Route path="/sustainability" element={<Sustainability />} />
        <Route path="/reports" element={<ReportsSettings deviceStatus={deviceStatus} />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

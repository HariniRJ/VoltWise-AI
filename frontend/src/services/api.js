const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  baseUrl: API_BASE,
  health: () => request('/api/health'),
  detectDevices: () => request('/api/device/detect'),
  getLiveTelemetry: (record = true) => request(`/api/telemetry/live?record=${record}`),
  getTelemetryHistory: (limit = 50) => request(`/api/telemetry/history?limit=${limit}`),
  getAnalytics: (limit = 100) => request(`/api/analytics?limit=${limit}`),
  getModelInfo: () => request('/api/predictions/model-info'),
  runPrediction: (payload) =>
    request('/api/predictions/run', { method: 'POST', body: JSON.stringify(payload) }),
  getPredictionHistory: () => request('/api/predictions/history'),
  getSmartCharging: () => request('/api/smart-charging'),
  getThermalStatus: () => request('/api/thermal'),
  updateThermalConfig: (payload) =>
    request('/api/thermal/config', { method: 'PUT', body: JSON.stringify(payload) }),
  getSustainabilitySummary: () => request('/api/sustainability/summary'),
  evaluateSustainability: (payload) =>
    request('/api/sustainability/evaluate', { method: 'POST', body: JSON.stringify(payload) }),
  getSettings: () => request('/api/settings'),
  updateSettings: (payload) =>
    request('/api/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  csvReportUrl: `${API_BASE}/api/reports/export/csv`,
  pdfReportUrl: `${API_BASE}/api/reports/export/pdf`,
};

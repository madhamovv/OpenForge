export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(/\/$/, '');

export type SystemStatus = {
  name: string;
  version: string;
  status: string;
  ai_provider: string;
  robotics: string;
};
export type Plugin = { name: string; loaded: string; type: string };
export type Device = { device_id: string; kind: string; connected: string };

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  status: () => get<SystemStatus>('/api/v1/status'),
  plugins: () => get<Plugin[]>('/api/v1/plugins'),
  devices: () => get<Device[]>('/api/v1/robotics/devices'),
  runAgent: async (prompt: string) => {
    const response = await fetch(`${apiBaseUrl}/api/v1/agents/run`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.detail ?? `API returned ${response.status}`);
    }
    return response.json() as Promise<{ run_id: string; output: string }>;
  },
};

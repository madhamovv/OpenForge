export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
export const apiBaseUrl = isDemoMode
  ? ''
  : (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(/\/$/, '');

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
  if (isDemoMode) {
    const previews: Record<string, unknown> = {
      '/api/v1/status': {
        name: 'OpenForge', version: 'Pages preview', status: 'operational',
        ai_provider: 'mock', robotics: 'mock',
      } satisfies SystemStatus,
      '/api/v1/plugins': [] satisfies Plugin[],
      '/api/v1/robotics/devices': [
        { device_id: 'preview-mock-1', kind: 'mock', connected: 'false' },
      ] satisfies Device[],
    };
    const preview = previews[path];
    if (preview === undefined) throw new Error(`No preview data for ${path}`);
    return preview as T;
  }
  const response = await fetch(`${apiBaseUrl}${path}`);
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  status: () => get<SystemStatus>('/api/v1/status'),
  plugins: () => get<Plugin[]>('/api/v1/plugins'),
  devices: () => get<Device[]>('/api/v1/robotics/devices'),
  runAgent: async (prompt: string) => {
    if (isDemoMode) {
      return { run_id: 'pages-preview', output: `Preview response: ${prompt.trim()}` };
    }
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

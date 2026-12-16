import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });

describe('dashboard API client', () => {
  it('reads the service status from the versioned route', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ name: 'OpenForge' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(api.status()).resolves.toEqual({ name: 'OpenForge' });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8000/api/v1/status');
  });

  it('sends an agent prompt as JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ run_id: 'run-1', output: 'ok' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(api.runAgent('hello')).resolves.toEqual({ run_id: 'run-1', output: 'ok' });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8000/api/v1/agents/run', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ prompt: 'hello' }),
    }));
  });
});

it('uses visible deterministic data in static Pages preview mode', async () => {
  vi.stubEnv('VITE_DEMO_MODE', 'true');
  vi.resetModules();
  const { api: previewApi, apiBaseUrl: previewApiBaseUrl, isDemoMode } = await import('./api');
  vi.stubGlobal('fetch', vi.fn());
  expect(isDemoMode).toBe(true);
  expect(previewApiBaseUrl).toBe('');
  await expect(previewApi.status()).resolves.toMatchObject({ name: 'OpenForge', ai_provider: 'mock' });
  await expect(previewApi.runAgent('hello')).resolves.toMatchObject({ output: 'Preview response: hello' });
  expect(fetch).not.toHaveBeenCalled();
});

it('provides preview-only device and plugin data without a backend', async () => {
  vi.stubEnv('VITE_DEMO_MODE', 'true');
  vi.resetModules();
  const { api: previewApi } = await import('./api');
  vi.stubGlobal('fetch', vi.fn());
  await expect(previewApi.plugins()).resolves.toEqual([]);
  await expect(previewApi.devices()).resolves.toEqual([
    { device_id: 'preview-mock-1', kind: 'mock', connected: 'false' },
  ]);
  expect(fetch).not.toHaveBeenCalled();
});

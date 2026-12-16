import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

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

import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './api';
import { loadWorkbenchData } from './useWorkbenchData';

describe('loadWorkbenchData', () => {
  it('does not request the timeline when the current page has no timeline consumer', async () => {
    const calls: string[] = [];
    const api = async <T>(path: string): Promise<T> => {
      calls.push(path);
      if (path === '/graphs') return { graphs: [] } as T;
      return { runs: [] } as T;
    };

    await expect(loadWorkbenchData(api)).resolves.toEqual({ graphs: [], runs: [] });
    expect(calls).toEqual(['/graphs', '/runs']);
  });

  it.each([404, 405, 501])('keeps Graph and Run data on a Host without timeline support (%i)', async status => {
    const calls: string[] = [];
    const api = async <T>(path: string): Promise<T> => {
      calls.push(path);
      if (path === '/graphs') return { graphs: [{ graph: 'rust-rsi', running: null }] } as T;
      if (path === '/runs') return { runs: [{ run: 'run-1', graph: 'rust-rsi', status: 'completed', running: false, started: '', updated: '', executed: [], objective: 'review' }] } as T;
      throw new ApiError(`GET /timeline → ${status}`, status);
    };

    await expect(loadWorkbenchData(api, '/timeline?days=30')).resolves.toEqual({
      graphs: [{ graph: 'rust-rsi', running: null }],
      runs: [{ run: 'run-1', graph: 'rust-rsi', status: 'completed', running: false, started: '', updated: '', executed: [], objective: 'review' }],
      timeline: null,
      timelineProblem: `GET /timeline → ${status}`,
    });
    expect(calls).toEqual(['/graphs', '/timeline?days=30', '/runs']);
  });

  it.each([new DOMException('aborted', 'AbortError'), new TypeError('network'),
    new ApiError('busy', 503), new ApiError('forbidden', 403)])('does not rescan Runs on %s', async error => {
    const calls: string[] = [];
    const api = async <T>(path: string): Promise<T> => {
      calls.push(path);
      if (path === '/graphs') return { graphs: [] } as T;
      throw error;
    };
    await expect(loadWorkbenchData(api, '/timeline')).rejects.toBe(error);
    expect(calls).toEqual(['/graphs', '/timeline']);
  });

  afterEach(() => vi.unstubAllGlobals());
  it('does not retry a 404 whose response body timed out', async () => {
    const timeout = new DOMException('body timed out', 'TimeoutError');
    const fetch = vi.fn(async (path: string) => path === '/graphs' ? Response.json({ graphs: [] })
      : { ok: false, status: 404, json: async () => { throw timeout; } });
    vi.stubGlobal('fetch', fetch);
    await expect(loadWorkbenchData(api, '/timeline')).rejects.toBe(timeout);
    expect(fetch.mock.calls.map(([path]) => path)).toEqual(['/graphs', '/timeline']);
  });

  it('publishes the timeline without waiting for Graphs or requesting Runs twice', async () => {
    const calls: string[] = [];
    let finishGraphs!: (value: { graphs: [] }) => void;
    const timeline = { runs: [], scheduled: [], schedules: [] };
    const updates: unknown[] = [];
    const api = <T>(path: string): Promise<T> => {
      calls.push(path);
      return (path === '/graphs' ? new Promise<{ graphs: [] }>(resolve => { finishGraphs = resolve; })
        : Promise.resolve(timeline)) as Promise<T>;
    };
    const request = loadWorkbenchData(api, '/timeline?days=30', data => updates.push(data));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(calls).toEqual(['/graphs', '/timeline?days=30']);
    expect(updates).toEqual([{ runs: [], timeline, timelineProblem: '' }]);
    finishGraphs({ graphs: [] });
    await expect(request).resolves.toEqual({ graphs: [], runs: [], timeline, timelineProblem: '' });
  });
});

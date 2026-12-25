import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, reason } from './api';
import type { GraphSummary, OurRun, TimelineData } from './model';

export type WorkbenchView = 'graph' | 'runs' | 'runDetail' | 'pilot' | 'plugins' | 'settings';
type ApiFetcher = <T>(path: string) => Promise<T>;
type WorkbenchData = {
  graphs: GraphSummary[];
  runs?: OurRun[];
  timeline?: TimelineData | null;
  timelineProblem?: string;
};
type Board = Pick<WorkbenchData, 'timeline' | 'timelineProblem' | 'runs'> & { path: string };
const noRuns: OurRun[] = [];

/** Timeline is an optional projection, requested only by its page. */
export async function loadWorkbenchData(apiCall: ApiFetcher, timelinePath?: string,
  publish?: (data: Partial<WorkbenchData>) => void): Promise<WorkbenchData> {
  const graphRequest = apiCall<{ graphs: GraphSummary[] }>('/graphs').then(data => { publish?.(data); return data; });
  // Both endpoints build the same full list. Fall back only for Hosts without
  // the timeline route, never after a timeout, cancellation or transient failure.
  const runRequest = (timelinePath
    ? apiCall<TimelineData>(timelinePath)
      .then(timeline => ({ runs: timeline.runs, timeline, timelineProblem: '' }))
      .catch(async error => {
        if (!(error instanceof ApiError) || ![404, 405, 501].includes(error.status)) throw error;
        return { ...(await apiCall<{ runs: OurRun[] }>('/runs')), timeline: null, timelineProblem: error.message };
      })
      .catch(error => {
        // Streaming consumers can show this error independently while Graphs
        // finishes. Never publish an empty list for a window we did not read.
        if (!publish) throw error;
        return { timelineProblem: reason(error) || '读取失败' };
      })
    : apiCall<{ runs: OurRun[] }>('/runs'))
    .then(data => { publish?.(data); return data; });
  const [graphList, runList] = await Promise.all([graphRequest, runRequest]);
  return { ...graphList, ...runList };
}

const localMidnight = () => new Date().setHours(0, 0, 0, 0);
function timelinePath(page: number, day: number) {
  const cutoff = new Date(day);
  cutoff.setDate(cutoff.getDate() + 1 - page * 30);
  const before = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
  return `/timeline?days=30&before=${before}`;
}

/** Owns disposable Host projections and their subscriptions; editor drafts live elsewhere. */
export function useWorkbenchData(view: WorkbenchView) {
  const [graphs, setGraphs] = useState<GraphSummary[]>([]);
  const [runs, setRuns] = useState<OurRun[]>([]);
  const [board, setBoard] = useState<Board>();
  const [timelineDay, setTimelineDay] = useState(localMidnight);
  const [timelinePage, setTimelinePage] = useState(0);
  const [problem, setProblem] = useState('');
  const request = useRef<AbortController | null>(null);
  const version = useRef(0);
  const authenticated = useRef(false);
  const subscribed = view === 'graph' || view === 'runs' || view === 'runDetail';
  const page = view === 'runs' ? timelinePage : null;

  const refresh = useCallback(async (after?: 'scheduleWrite') => {
    const current = ++version.current;
    request.current?.abort();
    // A write (even a lost reply) invalidates the entire plan/occurrence snapshot.
    // Neither a late poll nor closing and reopening the dialog may make it writable.
    if (after === 'scheduleWrite') setBoard(undefined);
    const controller = new AbortController();
    request.current = controller;
    const day = localMidnight();
    const path = page === null ? undefined : timelinePath(page, day);
    if (path) setTimelineDay(day);
    const read: ApiFetcher = path => api(path, 'GET', undefined, controller.signal);
    let receivedTimeline = false;
    const publish = (data: Partial<WorkbenchData>) => {
      if (controller.signal.aborted || current !== version.current) return;
      const { graphs, runs } = data;
      if (graphs) {
        setGraphs(previous => JSON.stringify(previous) === JSON.stringify(graphs) ? previous : graphs);
        if (path) setProblem(''); // The listener is confirmed even if this window is still loading.
      }
      if (runs) setRuns(previous => JSON.stringify(previous) === JSON.stringify(runs) ? previous : runs);
      if (path && 'timelineProblem' in data) {
        receivedTimeline = true;
        setBoard(previous => ({ ...(previous?.path === path ? previous : {}), ...data, path }));
      }
    };
    try {
      // A first visit to Pilot still verifies the Host's API-key requirement once.
      // After that the Pilot owns its session requests, without background workbench polling.
      if (subscribed) await loadWorkbenchData(read, path, publish);
      else publish(await read<{ graphs: GraphSummary[] }>('/graphs'));
      if (controller.signal.aborted || current !== version.current) return;
      authenticated.current = true;
      setProblem('');
    } catch (error) {
      if (controller.signal.aborted || current !== version.current) return;
      // If /graphs failed first it also cancels this read. A later /graphs
      // success alone must not re-enable writes on the previous timeline.
      if (path && !receivedTimeline) publish({ timelineProblem: reason(error) || '读取失败' });
      controller.abort();
      setGraphs(previous => previous.map(item => item.listener
        ? { ...item, listener: { ...item.listener, status: 'unavailable' } } : item));
      const message = (error as Error).message;
      setProblem(error instanceof TypeError || /fetch|network|ECONNREFUSED|proxy error/i.test(message)
        ? '后端 API 暂不可达，请检查 8077 服务及前端代理。' : `后端请求失败：${message}`);
    } finally {
      if (request.current === controller) request.current = null;
    }
  }, [subscribed, page]);

  useEffect(() => {
    if (subscribed || !authenticated.current) void refresh();
    const timer = subscribed ? window.setInterval(() => {
      if (!request.current) void refresh();
    }, 3000) : undefined;
    return () => { window.clearInterval(timer); version.current += 1; request.current?.abort(); };
  }, [refresh, subscribed]);

  const forgetGraph = (graph: string) => {
    // A list request started before deletion must not resurrect its row.
    version.current += 1; request.current?.abort();
    setBoard(undefined);
    setGraphs(items => items.filter(item => item.graph !== graph));
    setRuns(items => items.filter(item => item.graph !== graph));
  };
  // Guard during render, before the page-change effect and while a new request is pending.
  const visible = page !== null && board?.path === timelinePath(page, timelineDay) ? board : undefined;
  return { graphs, runs: page === null ? runs : visible?.runs ?? noRuns,
    timeline: visible?.timeline ?? null, timelineProblem: visible?.timelineProblem ?? '', timelineDay,
    timelinePage, setTimelinePage, problem, refresh, forgetGraph };
}

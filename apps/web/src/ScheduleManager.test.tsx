/** @vitest-environment jsdom */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScheduleManager } from './ScheduleManager';
import { Timeline } from './Timeline';
import { useWorkbenchData } from './useWorkbenchData';

it('can submit the only Graph when the catalog arrives after the form opens', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value() { this.open = false; } });
  const container = document.createElement('div'); document.body.appendChild(container);
  const root = createRoot(container);
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ schedule: { id: 'saved' } }) });
  vi.stubGlobal('fetch', fetchMock);
  const props = { schedules: [], refresh: vi.fn(), close: vi.fn() };
  try {
    await act(async () => root.render(<ScheduleManager {...props} graphs={[]} />));
    expect(container.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
    await act(async () => root.render(<ScheduleManager {...props} graphs={['only']} />));
    expect(container.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(false);
    const select = container.querySelectorAll('select')[1];
    await act(async () => { select.value = 'interval'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    await act(async () => container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ graph: 'only', rule: { type: 'interval' } });
    expect(props.refresh).toHaveBeenCalledOnce();
  } finally {
    await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); vi.restoreAllMocks();
  }
});

describe('schedule writes and timeline snapshots', () => {
  const original = { id: 'plan', graph: 'g', rule: { type: 'daily', time: '09:00' }, input: { revision: 'old' }, enabled: true, next_at: '2026-12-26T09:00:00' };
  const changed = { ...original, rule: { type: 'daily', time: '10:00' }, input: { revision: 'new' } };
  const snapshot = (...schedules: typeof original[]) => Response.json({ runs: [], scheduled: [], schedules });
  const timeout = new DOMException('signal timed out', 'TimeoutError');
  const read = vi.fn<() => Promise<Response>>(), write = vi.fn<(path: string, init: RequestInit) => Promise<Response>>();
  let container: HTMLDivElement, root: ReturnType<typeof createRoot>;
  const Board = () => {
    const data = useWorkbenchData('runs');
    return <Timeline data={data.timeline} problem={data.timelineProblem || data.problem} graphs={['g']}
      page={0} onPage={() => {}} onRefresh={data.refresh} onSelect={() => {}} />;
  };
  const dialog = () => container.querySelector('dialog[open]')!;
  const button = (label: string) => [...container.querySelectorAll('button')].find(b => b.ariaLabel === label || b.textContent?.includes(label))!;
  const click = (label: string) => act(async () => button(label).click());
  const tick = () => act(async () => vi.advanceTimersByTimeAsync(3000));
  const submit = () => dialog().querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  const change = async (selector: string, value: string) => act(async () => {
    const field = dialog().querySelector(selector)!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  beforeEach(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true); vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-25T12:00:00'));
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value() { this.open = true; } });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value() { this.open = false; } });
    container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
    read.mockReset().mockImplementation(async () => snapshot(original)); write.mockReset();
    vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {
      if (path === '/graphs') return Response.json({ graphs: [{ graph: 'g' }] });
      if (path.startsWith('/timeline?')) return read();
      return write(path, init);
    });
    await act(async () => root.render(<Board />)); await click('管理计划');
  });
  afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('blocks stale actions until a post-edit read succeeds, even if an older read settles late', async () => {
    await click('编辑 g 计划'); await change('[type=time]', '10:00'); await change('textarea', '{"revision":"new"}');
    let old!: (response: Response) => void, fail!: (error: Error) => void;
    read.mockImplementationOnce(() => new Promise(resolve => { old = resolve; }))
      .mockImplementationOnce(() => new Promise((_, reject) => { fail = reject; }));
    await tick();
    write.mockResolvedValueOnce(Response.json({ schedule: changed }));
    await act(async () => { submit(); submit(); });
    expect(write).toHaveBeenCalledOnce();
    expect(JSON.parse(String(write.mock.calls[0][1].body))).toEqual({ graph: 'g', rule: changed.rule, input: changed.input, enabled: true });
    expect(dialog().querySelector('.schedule-item')).toBeNull();
    await act(async () => fail(timeout)); await act(async () => old(snapshot(original)));
    expect(dialog().querySelector('[role=alert]')?.textContent).toContain('signal timed out');
    expect(dialog().querySelector('.schedule-item')).toBeNull(); expect(button('保存修改').disabled).toBe(true);
    await act(async () => { submit(); }); expect(write).toHaveBeenCalledOnce();
    read.mockResolvedValueOnce(snapshot(changed)); await click('重新读取计划');
    expect(dialog().querySelector('textarea')!.value).toContain('new'); expect(dialog().querySelector('[role=alert]')).toBeNull();
    write.mockResolvedValueOnce(Response.json({ schedule: { ...changed, enabled: false } }));
    read.mockResolvedValueOnce(snapshot({ ...changed, enabled: false })); await click('暂停');
    expect(write).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(write.mock.calls[1][1].body))).toEqual({ graph: 'g', rule: changed.rule, input: changed.input, enabled: false });
    expect(button('启用').disabled).toBe(false);
  });

  it('keeps a draft across midnight but only counts a confirmed empty list', async () => {
    await click('编辑 g 计划'); await change('textarea', '{"draft":1}');
    vi.setSystemTime(new Date('2026-12-26T00:00:01'));
    let fail!: (error: Error) => void;
    read.mockImplementationOnce(() => new Promise((_, reject) => { fail = reject; })); await tick();
    expect(dialog().textContent).not.toMatch(/已配置 · 0|还没有计划/);
    await act(async () => fail(timeout));
    expect(dialog().textContent).not.toMatch(/已配置 · 0|还没有计划/); expect(button('保存修改').disabled).toBe(true);
    read.mockResolvedValueOnce(snapshot()); await tick();
    expect(dialog().textContent).toContain('已配置 · 0'); expect(dialog().querySelector('textarea')!.value).toBe('{"draft":1}');
    expect(button('保存修改').disabled).toBe(true); expect(write).not.toHaveBeenCalled();
  });

  it('does not transfer a draft or delete confirmation to a changed plan with the same id', async () => {
    await click('编辑 g 计划'); await change('textarea', '{"draft":1}'); await click('删除 g 计划');
    read.mockRejectedValueOnce(timeout); await tick();
    expect(dialog().textContent).toContain('非最新'); expect(dialog().querySelector('.schedule-item')).toBeNull();
    read.mockResolvedValueOnce(snapshot(changed)); await tick();
    expect(button('确认删除')).toBeUndefined(); expect(button('保存修改').disabled).toBe(true);
    expect(button('暂停').disabled).toBe(true); expect(button('删除 g 计划').disabled).toBe(true);
    await act(async () => { submit(); }); expect(write).not.toHaveBeenCalled();
    expect(dialog().querySelector('textarea')!.value).toBe('{"draft":1}');
    await click('编辑 g 计划'); expect(dialog().querySelector('textarea')!.value).toContain('new'); expect(button('保存修改').disabled).toBe(false);
  });

  it('does not automatically repeat an unconfirmed create or allow accidental resubmission', async () => {
    write.mockRejectedValueOnce(timeout); read.mockResolvedValueOnce(snapshot(original, { ...original, id: 'created' }));
    await act(async () => { submit(); submit(); });
    expect(write).toHaveBeenCalledOnce(); expect(write.mock.calls[0][1].method).toBe('POST');
    expect(dialog().textContent).toContain('已配置 · 2'); expect(button('保存计划').disabled).toBe(true);
    await act(async () => { submit(); }); expect(write).toHaveBeenCalledOnce();
  });

  it('keeps a lost pause reply read-only across close and retry; only the new row can be resumed or deleted', async () => {
    const paused = { ...original, enabled: false };
    write.mockRejectedValueOnce(timeout); read.mockRejectedValueOnce(timeout);
    await click('暂停'); expect(dialog().textContent).toContain('无法确认操作结果');
    await click('关闭'); expect(button('管理计划')).toBeUndefined();
    read.mockResolvedValueOnce(snapshot(paused)); await click('重新连接'); await click('管理计划');
    expect(write).toHaveBeenCalledOnce(); expect(button('暂停')).toBeUndefined();
    write.mockResolvedValueOnce(Response.json({ schedule: original })); await click('启用');
    expect(JSON.parse(String(write.mock.calls[1][1].body)).enabled).toBe(true);
    await click('删除 g 计划'); const confirm = button('确认删除');
    write.mockResolvedValueOnce(Response.json({ deleted: true })); read.mockRejectedValueOnce(timeout);
    await act(async () => { confirm.click(); confirm.click(); });
    expect(write).toHaveBeenCalledTimes(3); expect(write.mock.calls[2][1].method).toBe('DELETE');
    expect(dialog().querySelector('.schedule-item')).toBeNull(); expect(dialog().textContent).not.toContain('还没有计划');
    read.mockResolvedValueOnce(snapshot()); await click('重新读取计划');
    expect(dialog().textContent).toContain('还没有计划'); expect(write).toHaveBeenCalledTimes(3);
  });
});

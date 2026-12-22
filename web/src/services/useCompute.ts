import { t } from './i18n';
import { useEffect, useRef, useState } from 'react';
import type { ComputeRequest, ComputeResult, WorkerReply } from './compute.worker';

type View = typeof import('../components/Results').Results;
type State = { status: 'idle' } | { status: 'loading' } | { status: 'done'; result: ComputeResult; View: View } | { status: 'error'; error: string };

// The calculator and the result screen are not needed to fill in the form, so they load apart from it.
let view: Promise<View> | undefined;
const loadView = () => (view ??= import('../components/Results').then((m) => m.Results, (e: unknown) => { view = undefined; throw e; }));
const loadFailed = (detail?: string) => `${t('Không tải được bộ tính toán. Hãy kiểm tra kết nối mạng rồi tải lại trang', 'The calculator could not load. Check your connection, then reload the page')}${detail ? ` (${detail})` : ''}.`;

/** Runs the engines in a Web Worker. With `warm`, both load in the background while the form is being filled in. */
export function useCompute(req: ComputeRequest | null, warm: boolean): State {
  const worker = useRef<Worker | null>(null);
  const lastId = useRef(0);
  const [state, setState] = useState<State>({ status: 'idle' });
  // a worker that failed to load never replies: drop it, so the next try starts a new one
  const drop = (w: Worker) => { w.terminate(); if (worker.current === w) worker.current = null; };
  const start = () => {
    if (worker.current) return worker.current;
    const w = worker.current = new Worker(new URL('./compute.worker.ts', import.meta.url), { type: 'module' });
    w.onerror = () => drop(w);
    return w;
  };
  const idle = warm && !req;
  useEffect(() => {
    if (!idle) return;
    const go = () => { start(); loadView().catch(() => { /* tried again when a chart is asked for */ }); };
    if (document.readyState === 'complete') { go(); return; }
    addEventListener('load', go, { once: true }); // after the form and its fonts
    return () => removeEventListener('load', go);
  }, [idle]);
  useEffect(() => {
    if (!req) { setState({ status: 'idle' }); return; }
    const w = start(), screen = loadView(), id = ++lastId.current;
    screen.catch(() => { if (live) setState({ status: 'error', error: loadFailed() }); });
    let live = true;
    // A new year or option keeps the results on screen until the new ones land, so the reader's choices and open folds
    // stay. Another person always comes through the form, which sets idle first.
    setState((s) => (s.status === 'done' ? s : { status: 'loading' }));
    w.onmessage = (e: MessageEvent<WorkerReply>) => {
      const reply = e.data;
      if (reply.id !== id) return; // an earlier request, overtaken
      if (!reply.ok) { if (live) setState({ status: 'error', error: reply.loadFailed ? loadFailed() : reply.error }); return; }
      screen.then((View) => { if (live) setState({ status: 'done', result: reply.result, View }); }, () => { /* shown above */ });
    };
    w.onerror = (e) => { drop(w); if (live) setState({ status: 'error', error: loadFailed(e.message) }); };
    w.onmessageerror = () => { if (live) setState({ status: 'error', error: t('Không đọc được kết quả tính toán.', 'The results could not be read.') }); };
    w.postMessage({ id, req });
    return () => { live = false; };
  }, [req]);
  // Clear the ref too: StrictMode (and fast refresh) unmount and remount, and a terminated worker never replies.
  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);
  return state;
}

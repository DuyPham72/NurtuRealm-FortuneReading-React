import { t } from './i18n';
import { useEffect, useRef, useState } from 'react';
import type { ComputeRequest, ComputeResult, WorkerReply } from './compute.worker';

type State = { status: 'idle' } | { status: 'loading' } | { status: 'done'; result: ComputeResult } | { status: 'error'; error: string };

/** Runs the engines in a Web Worker (created lazily on first use). */
export function useCompute(req: ComputeRequest | null): State {
  const worker = useRef<Worker | null>(null);
  const [state, setState] = useState<State>({ status: 'idle' });
  useEffect(() => {
    if (!req) { setState({ status: 'idle' }); return; }
    worker.current ??= new Worker(new URL('./compute.worker.ts', import.meta.url), { type: 'module' });
    const w = worker.current;
    let live = true;
    setState({ status: 'loading' });
    w.onmessage = (e: MessageEvent<WorkerReply>) => {
      if (!live) return;
      setState(e.data.ok ? { status: 'done', result: e.data.result } : { status: 'error', error: e.data.error });
    };
    w.onerror = (e) => {
      // a worker that failed to load never replies: drop it, so the next try starts a new one
      w.terminate();
      if (worker.current === w) worker.current = null;
      if (live) setState({ status: 'error', error: `${t('Không tải được bộ tính toán. Hãy kiểm tra kết nối mạng rồi tải lại trang', 'The calculator could not load. Check your connection, then reload the page')}${e.message ? ` (${e.message})` : ''}.` });
    };
    w.onmessageerror = () => { if (live) setState({ status: 'error', error: t('Không đọc được kết quả tính toán.', 'The results could not be read.') }); };
    w.postMessage(req);
    return () => { live = false; };
  }, [req]);
  // Clear the ref too: StrictMode (and fast refresh) unmount and remount, and a terminated worker never replies.
  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);
  return state;
}

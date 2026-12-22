import { useEffect, useState } from 'react';
import { t } from '../services/i18n';

type Pages = typeof import('./Pages');
let pages: Pages | null = null;
/** The text pages load on their own: the chart does not need them, and they do not need the chart. */
export const loadPages = () => import('./Pages').then((m) => { pages = m; });

export function ContentPage({ route }: { route: 'phuong-phap' | 'do-tin-cay' | 'quyen-rieng-tu' }) {
  const [state, setState] = useState<'ready' | 'loading' | 'failed'>(pages ? 'ready' : 'loading');
  useEffect(() => { if (!pages) loadPages().then(() => setState('ready'), () => setState('failed')); }, []);
  if (!pages) return <main className="page" aria-busy={state === 'loading'}>{state === 'failed' && <p className="callout warn" role="alert">{t('Không tải được trang này. Hãy kiểm tra kết nối mạng rồi tải lại trang.', 'This page could not load. Check your connection, then reload the page.')}</p>}</main>;
  const Page = { 'phuong-phap': pages.MethodPage, 'do-tin-cay': pages.ReliabilityPage, 'quyen-rieng-tu': pages.PrivacyPage }[route];
  return <Page />;
}

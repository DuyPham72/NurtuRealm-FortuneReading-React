import { useEffect, useMemo, useState } from 'react';
import type { BirthInput } from '@laso/engines/time';
import { BirthForm } from './components/BirthForm';
import type { ChartOptions } from './components/Results';
import { ResultsSkeleton } from './components/ResultsSkeleton';
import { ContentPage } from './pages/ContentPage';
import { useCompute } from './services/useCompute';
import { loadLast, saveLast, clearAll } from './services/storage';
import { DrumMark } from './charts/DrumMark';
import { TABS, type TabId } from './services/systems';
import { t, t as tr, LANG, setLang, resumeAfterSwitch, inputError } from './services/i18n';

const PAGES = ['phuong-phap', 'do-tin-cay', 'quyen-rieng-tu'] as const;
type Route = 'app' | (typeof PAGES)[number];
export const routeOf = (p: string): Route => PAGES.find((x) => p.startsWith(`/${x}`)) ?? 'app';

export function App() {
  const [route, setRoute] = useState<Route>(routeOf(location.pathname));
  const [input, setInput] = useState<BirthInput | null>(() => (resumeAfterSwitch() || history.state?.chart ? loadLast() : null));
  const [editing, setEditing] = useState(input === null);
  const [tab, setTabState] = useState<TabId>(tabOf);
  useEffect(() => { document.title = TITLES[route]; }, [route]);
  const setTab = (t: TabId) => { setTabState(t); const u = new URL(location.href); if (t === 'tong-hop') u.searchParams.delete('tab'); else u.searchParams.set('tab', t); history.replaceState(history.state, '', u); };
  const [opts, setOpts] = useState<ChartOptions>(() => {
    const o: ChartOptions = { houseSystem: 'placidus', tuHoa: 'vietnam', khoiViet: 'verse', leapMonth: 'same', numLifePath: 'sum-all', numY: 'vowel', year: new Date().getFullYear() };
    try { const s = sessionStorage.getItem('laso:opts'); sessionStorage.removeItem('laso:opts'); return s ? { ...o, ...JSON.parse(s) } : o; } catch { return o; }
  });
  // Switching language reloads the page: the hour, year and schools chosen wait in this tab's session.
  useEffect(() => {
    const keep = () => { try { sessionStorage.setItem('laso:opts', JSON.stringify(opts)); } catch { /* not kept */ } };
    addEventListener('laso:switch', keep);
    return () => removeEventListener('laso:switch', keep);
  }, [opts]);
  const [formKey, setFormKey] = useState(0);

  // An open chart is its own history entry ({ chart: true }), so Back returns to the form and a reload keeps the chart.
  useEffect(() => {
    if (!editing && !history.state?.chart) history.replaceState({ chart: true }, ''); // reopened after a language switch
    const f = () => { const r = routeOf(location.pathname); setRoute(r); if (r === 'app') { setTabState(tabOf()); setEditing(!history.state?.chart); if (history.state?.chart) setInput((i) => i ?? loadLast()); } };
    addEventListener('popstate', f);
    f(); // a Back pressed while the page was still starting came before this listener
    return () => removeEventListener('popstate', f);
  }, []);
  const edit = () => { history.pushState(null, ''); setEditing(true); };
  const nav = (r: Route) => { history.pushState(r === 'app' && !editing ? { chart: true } : null, '', (r === 'app' ? '/' : `/${r}`) + (tab === 'tong-hop' ? '' : `?tab=${tab}`)); setRoute(r); scrollTo(0, 0); };

  const req = useMemo(() => (input && !editing ? {
    input, forYear: opts.year, lang: LANG, western: { houseSystem: opts.houseSystem },
    tuviOptions: { tuHoa: opts.tuHoa, khoiViet: opts.khoiViet, leapMonth: opts.leapMonth }, ...(opts.tuviHour !== undefined ? { tuviHour: opts.tuviHour } : {}),
    numerologyOptions: { lifePath: opts.numLifePath, y: opts.numY, keepMasters: true },
  } : null), [input, editing, opts]);
  const state = useCompute(req, route === 'app');

  // The hour picked for Tử Vi and the year viewed belong to one person: another birth date starts afresh.
  const freshOpts = () => setOpts(({ tuviHour: _hour, ...o }) => ({ ...o, year: new Date().getFullYear() }));
  const submit = (i: BirthInput) => {
    const was = input ?? loadLast(); // null after a language switch on the form
    if (was && JSON.stringify([i.date, i.time]) !== JSON.stringify([was.date, was.time])) freshOpts();
    saveLast(i); setInput(i); setEditing(false); history.pushState({ chart: true }, ''); scrollTo(0, 0);
  };
  const clear = () => { clearAll(); freshOpts(); if (route === 'app') history.replaceState(null, ''); setFormKey((k) => k + 1); setInput(null); setEditing(true); };

  const r = state.status === 'done' ? state.result : null, Results = state.status === 'done' ? state.View : null;
  const m = r?.moment;
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a className="brand" href="/" onClick={(e) => { e.preventDefault(); nav('app'); }}>
            <DrumMark detail="small" className="brand-mark" /><span className="brand-name">NurtuRealm</span>
          </a>
          {route === 'app' && !editing && input && (
            // Rendered from the input immediately (same lines as the final summary) so the header never grows.
            <div className="summary" aria-label={t('Thông tin sinh', 'Birth details')}>
              {input.name && <b>{input.name}</b>}
              <span>{m ? `${m.civil.d}/${m.civil.m}/${m.civil.y}` : `${input.date.d}/${input.date.m}/${input.date.y}${input.date.kind === 'lunar' ? t(' (âm)', ' (lunar)') : ''}`}{input.time ? ` · ${String(input.time.h).padStart(2, '0')}:${String(input.time.mi).padStart(2, '0')}` : t(' · không rõ giờ', ' · time unknown')}</span>
              <span>{m ? `${t('Âm lịch', 'Lunar')} ${m.lunar.day}/${m.lunar.month}${m.lunar.leap ? t(' nhuận', ' leap') : ''}/${m.lunar.year}` : t('Âm lịch …', 'Lunar …')}</span>
              <span>{input.place.name}{m ? ` · UTC${utcText(m.utcOffsetMinutes)}` : ''}</span>
            </div>
          )}
          <div className="top-actions">
            {route === 'app' && !editing && input && <button type="button" className="btn on-shell" onClick={edit}>{t('Sửa thông tin', 'Edit')}</button>}
            <button type="button" className="btn on-shell lang-btn" onClick={() => setLang(LANG === 'vi' ? 'en' : 'vi', !editing)} aria-label={t('Chuyển sang tiếng Anh', 'Switch to Vietnamese')} title={t('English', 'Tiếng Việt')}>{LANG === 'vi' ? 'EN' : 'VI'}</button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      {route !== 'app' && <ContentPage key={route} route={route} />}
      {/* stays mounted behind a text page, so a half-filled form is still there on the way back */}
      {(editing || !input) && <main className="page" hidden={route !== 'app'}><BirthForm key={formKey} initial={input ?? loadLast()} onSubmit={submit} onClear={clear} /></main>}
      {route === 'app' && !editing && input && (state.status === 'error' ? <main className="page"><div className="form-wrap"><h1>{t('Không lập được lá số', 'The chart could not be drawn')}</h1><p className="callout warn" role="alert">{inputError(state.error)}</p><button className="btn primary" onClick={edit}>{t('Sửa thông tin', 'Edit')}</button></div></main>
        : r && Results ? <Results result={r} tab={tab} onTab={setTab} opts={opts} onOpts={setOpts} onEdit={edit} />
        : <ResultsSkeleton tab={tab} />)}

      <footer className="footer">
        <a href="/phuong-phap" onClick={(e) => { e.preventDefault(); nav('phuong-phap'); }}>{t('Phương pháp', 'Method')}</a>
        <a href="/do-tin-cay" onClick={(e) => { e.preventDefault(); nav('do-tin-cay'); }}>{t('Về độ tin cậy', 'On reliability')}</a>
        <a href="/quyen-rieng-tu" onClick={(e) => { e.preventDefault(); nav('quyen-rieng-tu'); }}>{t('Quyền riêng tư', 'Privacy')}</a>
        <button type="button" onClick={clear}>{t('Xoá dữ liệu của tôi', 'Delete my data')}</button>
        <a href="https://github.com/DuyPham72/NurtuRealm-FortuneReading-React" target="_blank" rel="noopener noreferrer">{t('★ Tặng NurtuRealm một sao trên GitHub', '★ Give NurtuRealm a star on GitHub')}</a>
        <span>{t('Dùng để tham khảo, chiêm nghiệm và giải trí. Địa danh: GeoNames (CC BY 4.0).', 'For reference, reflection and fun. Place names: GeoNames (CC BY 4.0).')}</span>
      </footer>
    </>
  );
}

/** The result tab named in the address (?tab=bazi). */
const tabOf = () => { const q = new URLSearchParams(location.search).get('tab'); return (TABS.some((x) => x.id === q) ? q : 'tong-hop') as TabId; };

/** The tab title of each page (the Vietnamese ones match scripts/prerender.mjs). */
const TITLES: Record<Route, string> = {
  app: t('NurtuRealm — lá số của bạn', 'NurtuRealm — your birth chart'), 'phuong-phap': t('Phương pháp — NurtuRealm', 'Method — NurtuRealm'),
  'do-tin-cay': t('Về độ tin cậy — NurtuRealm', 'On reliability — NurtuRealm'), 'quyen-rieng-tu': t('Quyền riêng tư — NurtuRealm', 'Privacy — NurtuRealm'),
};

/** +7, −3:30; old local times are uneven (Paris 1900: +0:09). */
const utcText = (min: number) => { const a = Math.round(Math.abs(min)); return `${min < 0 ? '−' : '+'}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`; };

function ThemeToggle() {
  const [t, setT] = useState<string>(() => {
    const q = new URLSearchParams(location.search).get('theme');
    if (q === 'light' || q === 'dark') return q;
    try { return localStorage.getItem('laso:theme') ?? 'auto'; } catch { return 'auto'; }
  });
  useEffect(() => {
    if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('laso:theme', t); } catch { /* per-viewer convenience only */ }
  }, [t]);
  const next = t === 'auto' ? 'light' : t === 'light' ? 'dark' : 'auto';
  const label = t === 'auto' ? tr('Giao diện: theo máy', 'Theme: system') : t === 'light' ? tr('Giao diện: sáng', 'Theme: light') : tr('Giao diện: tối', 'Theme: dark');
  return (
    <button type="button" className="btn on-shell" onClick={() => { const u = new URL(location.href); u.searchParams.delete('theme'); history.replaceState(history.state, '', u); setT(next); }} aria-label={`${label}. ${tr('Bấm để đổi.', 'Press to change.')}`} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="8" cy="8" r="6.5" />{t !== 'light' && <path d="M8 1.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" />}</svg>
    </button>
  );
}

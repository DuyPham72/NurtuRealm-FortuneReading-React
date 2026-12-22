import { t as tr } from '../services/i18n';
import { TABS, type TabId } from '../services/systems';

/** Shown while the chart is worked out and its screen loads. */
export function ResultsSkeleton({ tab }: { tab: TabId }) {
  return (
    <>
      <nav className="tabs" aria-label={tr('Hệ thống', 'Systems')}>
        <div className="tabs-in">{TABS.map((t) => <span key={t.id} className="tab" aria-selected={tab === t.id}>{t.label}</span>)}</div>
      </nav>
      <main className="page" aria-busy="true">
        <div className="split">
          <div className="chart-col"><div className="skeleton-chart" /></div>
          <section className="panel"><p className="hint">{tr('Đang tính lá số trên máy của bạn…', 'Drawing your chart on your device…')}</p></section>
        </div>
      </main>
    </>
  );
}

import { t as tr, LANG, label, themeTitle, body, signName, sign, el, bright, palace, dignity, ganzhi, stemName, engineLine, branchName, sumText, zoneName } from '../services/i18n';
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { SYNTHESIS_NOTE, THEMES, type Theme } from '@laso/readings/vocab';
import { starName } from '../services/stars';
import type { ComputeResult, Plain } from '../services/compute.worker';
import { DrumMark } from '../charts/DrumMark';
import { SYSTEM_META, SYSTEM_ABOUT, TABS, RING_ORDER, fmtDeg, type TabId } from '../services/systems';
import { DrumFace, THEME_SHORT } from '../charts/DrumFace';
import { TuviBoard, EL_VAR, BRIGHT, isHoa } from '../charts/TuviBoard';
import { TUVI_GLOSSARY as GLOSS_VI, TUVI_GLOSSARY_EN, starPlain } from '@laso/readings/glossary';
const TUVI_GLOSSARY = LANG === 'en' ? TUVI_GLOSSARY_EN : GLOSS_VI;
import { Wheel, ELEMENT_FILL, ELEMENT_NAME, GLYPH } from '../charts/Wheel';
import { AspectGrid, Balance, HouseRulers } from '../charts/AspectGrid';
import { Pillars, ElementRing, ElementLegend, LuckBand, Relations, PillarCard, type PillarKey } from '../charts/BaziChart';
import { NumberDrum, BirthGrid, MatrixStar, CHAKRA } from '../charts/NumberCharts';
import { Readings, HowBox, Fold, Meanings } from './Readings';
import { Picto } from './Pictos';
import { GUIDES } from '../services/guides';
import { CHAKRA_ABOUT, CHAKRA_COLS, CHAKRA_ORIGIN, ELEMENT_ABOUT, HOUSES, MATRIX_POINT_ABOUT } from '../services/explain';
import { MATRIX_ZONES, KARMIC_LESSONS, KARMIC_TAILS, KARMIC_LESSONS_EN, KARMIC_TAILS_EN, ZONE_EN, karmicLessonsFor, karmicTailOf, matrixStage } from '@laso/readings/rules';
// Matrix zone and karmic texts in the chosen language (the English sets mirror the Vietnamese ones key for key, lesson for lesson).
const zoneText = (z: { id: string; title: string; about: string }) => (LANG === 'en' && ZONE_EN[z.id]) || z;
const tailText = (kt: ReturnType<typeof karmicTailOf>) => kt && LANG === 'en' ? KARMIC_TAILS_EN[Object.keys(KARMIC_TAILS).find((k) => KARMIC_TAILS[k] === kt)!] ?? kt : kt;
const lessonText = (title: string) => { const i = KARMIC_LESSONS.findIndex((l) => l.title === title); return LANG === 'en' ? KARMIC_LESSONS_EN[i] : undefined; };

/** True on phone-width screens; follows rotation and resizing. */
function usePhone() {
  const q = '(max-width: 640px)';
  const [phone, setPhone] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const m = matchMedia(q), f = () => setPhone(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return phone;
}

/** Phones: a one-line strip of choices pinned at the top of the reading column (Tổng hợp, Tử Vi, Thần số học).
 *  `reveal(fromChart)`: after a pick on the chart above, scroll down to the readings; after a pick on the strip,
 *  return to their start only when the reader has scrolled past it. The chosen chip is kept centred in the strip. */
function usePinnedStrip(selected: unknown) {
  const phone = usePhone();
  const readRef = useRef<HTMLDivElement>(null), barRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const bar = barRef.current, btn = bar?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (bar && btn) bar.scrollTo({ left: btn.offsetLeft - bar.clientWidth / 2 + btn.offsetWidth / 2, behavior: 'smooth' });
  }, [selected, phone]);
  const reveal = (fromChart: boolean) => {
    const el = readRef.current;
    // wider screens: the chart sits beside the text, so only bring the text back when it was scrolled past
    if (!phone && fromChart && el && el.getBoundingClientRect().top < 0) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    if (phone && el && (fromChart || el.getBoundingClientRect().top < 0)) requestAnimationFrame(() => el.scrollIntoView({ behavior: fromChart ? 'smooth' : 'auto', block: 'start' }));
  };
  return { phone, readRef, barRef, reveal };
}

const YEAR_TABS = new Set<TabId>(['tong-hop', 'tuvi', 'numerology', 'matrix', 'bazi']);

/** Head of every result tab: what the system is and (where it matters) the year viewed. */
function ViewBar({ tab, opts, onOpts, birthYear }: { tab: TabId; opts: ChartOptions; onOpts: (o: ChartOptions) => void; birthYear: number }) {
  const now = new Date().getFullYear();
  const setYear = (y: number) => onOpts({ ...opts, year: Math.min(Math.max(y, Math.max(1800, birthYear)), Math.min(2300, Math.max(now, birthYear + 120))) });
  return (
    <div className="viewbar">
      <p className="sys-about"><b>{tab === 'tong-hop' ? tr('Tổng hợp', 'Overview') : SYSTEM_META[tab].label}:</b> {SYSTEM_ABOUT[tab]}</p>
      <div className="viewbar-ctl">
        {YEAR_TABS.has(tab) && (
          <div className="year-pick" role="group" aria-label={tr('Năm đang xem', 'Year shown')}>
            <button type="button" className="btn" aria-label={tr('Năm trước', 'Previous year')} onClick={() => setYear(opts.year - 1)}>‹</button>
            <span aria-live="polite">{tr('Năm', 'Year')} <b>{opts.year}</b></span>
            <button type="button" className="btn" aria-label={tr('Năm sau', 'Next year')} onClick={() => setYear(opts.year + 1)}>›</button>
            {opts.year !== now && <button type="button" className="linklike" onClick={() => setYear(now)}>{tr('Về năm nay', 'This year')}</button>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Settings for people who know the system (schools, extra marks on the chart), folded; the closed line says which are in use. */
function ExpertOptions({ current, children }: { current: string; children: ReactNode }) {
  return (
    <details className="expert-opts">
      <summary><span>{tr('Tuỳ chọn cho người đã biết', 'Options for practitioners')}</span><span className="expert-now">{current}</span></summary>
      <div className="expert-body">{children}</div>
    </details>
  );
}
/** "Bảng chi tiết": the practitioner tables of a tab, folded at its end. One remembered choice for every tab, so a
 *  reader who opens it once finds the tables open everywhere (and so does anyone who used the old Chuyên sâu view). */
function DetailTables({ what, children }: { what: string; children: ReactNode }) {
  const [open] = useState(() => { try { return (localStorage.getItem('laso:details') ?? (localStorage.getItem('laso:mode') === 'expert' ? 'open' : '')) === 'open'; } catch { return false; } });
  const remember = (o: boolean) => { try { localStorage.setItem('laso:details', o ? 'open' : 'closed'); } catch { /* storage unavailable */ } };
  return (
    <details className="expert-opts detail-tables" open={open} onToggle={(e) => { if (e.target === e.currentTarget) remember(e.currentTarget.open); }}>
      <summary><span>{tr('Bảng chi tiết', 'Detailed tables')}</span><span className="expert-now">{what}</span></summary>
      {children}
    </details>
  );
}
const TUHOA_LABEL = { vietnam: tr('phổ biến ở Việt Nam', 'common Vietnamese'), thienLuong: tr('theo cụ Thiên Lương', 'after Thiên Lương') } as const;
const KHOIVIET_LABEL = { verse: '“Giáp Mậu Canh…”', canhTan: '“Canh Tân phùng Mã Hổ”', thienLuong: tr('theo Thiên Lương', 'after Thiên Lương') } as const;
const HOUSE_LABEL = { placidus: 'Placidus', wholeSign: 'Whole Sign', equal: 'Equal' } as const;

/** "Cách đọc …": a plain key to the chart beside it. The viewer's open/closed choice is remembered (per-viewer convenience). */
function GuideBox({ id, title, intro, terms }: { id: string; title: string; intro: string; terms: { term: string; plain: string }[] }) {
  const key = id === 'tuvi' ? 'laso:tuvi-guide' : `laso:guide-${id}`;
  // Folded by default so the chart column stays short; a desktop reader who opened it once finds it open again.
  // Phones and tablets always start folded (the readings come first there).
  const [open] = useState(() => {
    const wide = typeof matchMedia === 'function' && matchMedia('(min-width: 981px)').matches;
    if (!wide) return false;
    try { return localStorage.getItem(key) === 'open'; } catch { return false; }
  });
  const remember = (o: boolean) => { try { localStorage.setItem(key, o ? 'open' : 'closed'); } catch { /* storage unavailable */ } };
  return (
    <details className="guide" open={open} onToggle={(e) => remember((e.target as HTMLDetailsElement).open)}>
      <summary>{title}</summary>
      <p className="hint">{intro}</p>
      <dl className="glossary">{terms.map((x) => <div key={x.term}><dt>{x.term}</dt><dd>{x.plain}</dd></div>)}</dl>
    </details>
  );
}

export interface ChartOptions {
  houseSystem: 'placidus' | 'wholeSign' | 'equal';
  tuHoa: 'vietnam' | 'thienLuong';
  khoiViet: 'verse' | 'canhTan' | 'thienLuong';
  leapMonth: 'same' | 'split15';
  tuviHour?: number;
  numLifePath: 'sum-all' | 'reduce-parts';
  numY: 'vowel' | 'auto' | 'consonant';
  /** Year viewed for lưu niên, năm cá nhân, năm Bát Tự. */
  year: number;
}
interface Props { result: ComputeResult; tab: TabId; onTab: (t: TabId) => void; opts: ChartOptions; onOpts: (o: ChartOptions) => void; onEdit: () => void }

/** Same tab bar and chart area while the worker computes, so nothing shifts when results land. */
export function Results({ result, tab, onTab, opts, onOpts, onEdit }: Props) {
  // A sticky chart column taller than the window would hide its bottom until the page ends. Pin it by its
  // bottom instead (negative top): it scrolls with the page until its last part is in view, then stays.
  useEffect(() => {
    const cols = [...document.querySelectorAll<HTMLElement>('.chart-col')];
    const fit = () => cols.forEach((el) => { el.style.top = `${Math.min(16, innerHeight - el.offsetHeight - 16)}px`; });
    const ro = new ResizeObserver(fit);
    cols.forEach((el) => ro.observe(el));
    addEventListener('resize', fit);
    fit();
    return () => { ro.disconnect(); removeEventListener('resize', fit); };
  }, [tab, !result.tuvi]); // Tử Vi has no chart column until a birth hour is picked
  // a chart reopened on a later tab: bring that tab into view in the phone's scrolling bar
  useEffect(() => { const b = document.getElementById(`tab-${tab}`), bar = b?.parentElement; if (b && bar) bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2; }, [tab]);
  const go = (dir: number) => { const i = TABS.findIndex((t) => t.id === tab), next = TABS[(i + dir + TABS.length) % TABS.length]!.id; onTab(next); document.getElementById(`tab-${next}`)?.focus(); };
  return (
    <>
      <nav className="tabs" aria-label={tr('Hệ thống', 'Systems')}>
        <div className="tabs-in" role="tablist" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && !e.altKey && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(d); } }}>
          {TABS.map((t) => (
            <button key={t.id} role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1} className="tab" onClick={() => onTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      <main className="page"><div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        <ViewBar tab={tab} opts={opts} onOpts={onOpts} birthYear={result.moment.civil.y} />
        {result.moment.warnings.filter((w) => w.code !== 'time.unknown').map((w) => <p key={w.code} className="callout warn" role="note">{engineLine(w.message)}</p>)}
        {tab === 'tong-hop' && <Synthesis result={result} />}
        {tab === 'western' && <WesternTab result={result} opts={opts} onOpts={onOpts} />}
        {tab === 'tuvi' && <TuviTab result={result} opts={opts} onOpts={onOpts} />}
        {tab === 'bazi' && <BaziTab result={result} />}
        {tab === 'numerology' && <NumerologyTab result={result} onEdit={onEdit} opts={opts} onOpts={onOpts} />}
        {tab === 'matrix' && <MatrixTab result={result} year={opts.year} />}
      </div>
      <p className="next-tab"><button type="button" className="btn" onClick={() => { go(1); scrollTo(0, 0); }}>{tab === TABS.at(-1)!.id ? tr('Về Tổng hợp', 'Back to Overview') : `${tr('Tiếp theo:', 'Next:')} ${TABS[TABS.findIndex((x) => x.id === tab) + 1]!.label}`} <span aria-hidden="true">→</span></button></p>
      </main>
    </>
  );
}

function Synthesis({ result }: { result: ComputeResult }) {
  const [sel, setSel] = useState<Theme>('core');
  const t = result.synthesis.find((x) => x.theme === sel)!;
  const systems = RING_ORDER.filter((s) => t.bySystem[s]?.length);
  const l = result.moment.lunar, agreed = result.synthesis.filter((x) => x.convergent.length);
  // Phones: the theme chips ride along at the top of the screen while the readings scroll; choosing a theme from
  // further down brings the new readings to their start.
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const choose = (th: Theme) => { setSel(th); reveal(false); };
  const chips = (ref?: Ref<HTMLUListElement>) => (
    <ul className="theme-list" aria-label={tr('Chủ đề', 'Themes')} ref={ref}>{result.synthesis.map((x) => <li key={x.theme}><button type="button" aria-pressed={x.theme === sel} onClick={() => choose(x.theme)}>{THEME_SHORT[x.theme]}</button></li>)}</ul>
  );
  return (
    <>
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="drum-h">
        <h3 className="card-title" id="drum-h">{tr('Mặt trống', 'The drum')} <span className="card-sub">{tr('năm hệ thống × chín chủ đề', 'five systems × nine themes')}</span></h3>
        <DrumFace themes={result.synthesis} selected={sel} onSelect={choose} centre={`${l.day}/${l.month}${l.leap ? tr('N', ' leap') : ''}`} centreSub={`${tr('âm lịch', 'lunar')} ${l.year}`} />
        <p className="chart-cap">{tr('Bấm vào một chủ đề để xem chi tiết', 'Press a theme for details')}</p>
        <div className="legend drum-key"><span><i className="key-cell" style={{ opacity: 0.22 }} /><i className="key-cell" style={{ opacity: 0.58 }} /><i className="key-cell" style={{ opacity: 0.92 }} />{tr('màu càng rõ, càng nhiều hệ thống nói giống nhau', 'stronger colour: more systems agree')}</span></div>
        <Fold title={tr('Cách đọc mặt trống', 'How to read the drum')}>
          <p className="ring-order">{tr('Các vòng từ ngoài vào: ', 'Rings from the outside in: ')}{RING_ORDER.map((s, i) => <span key={s}>{i ? ' · ' : ''}<b>{SYSTEM_META[s].label}</b></span>)}</p>
          <div className="legend drum-key">
            <span><i className="key-agree" />{tr('cùng hướng', 'agreement')}</span>
            <span><b className="key-count">· 1</b>{tr('số điểm cùng hướng', 'number of agreements')}</span>
          </div>
        </Fold>
        </section>
        <section className="card agree-card" aria-labelledby="agree-h">
          <h3 className="card-title" id="agree-h">{tr('Các điểm cùng hướng', 'Where the systems agree')}</h3>
          {agreed.length === 0 ? <p className="agree-note">{tr('Chưa có nét nào được ba hệ thống cùng nói tới.', 'No trait is named by three systems yet.')}</p> : <>
          <p className="agree-note">{tr('Nét được ba hệ thống trở lên nói tới. Đây là gợi ý, không phải bằng chứng.', 'Traits named by three or more systems. An idea to think about, not proof.')}</p>
          <ul className="agree-list">{agreed.map((x) => <li key={x.theme}><button type="button" aria-pressed={x.theme === sel} onClick={() => choose(x.theme)}><b>{THEME_SHORT[x.theme]}</b><span>{x.convergent.map((c, i, all) => <Fragment key={c.label}><span className="trait">{label(c.label, c.text)}{i < all.length - 1 && ' ·'}</span> </Fragment>)}</span></button></li>)}</ul>
          <Fold title={tr('Hệ thống nào nói tới nét nào?', 'Which system names which trait?')}>
          <table className="agree-grid">
            <caption className="visually-hidden">{tr('Hệ thống nào nói tới nét nào', 'Which systems name which trait')}</caption>
            <thead><tr><td />{RING_ORDER.map((s) => <th key={s} scope="col"><span aria-hidden="true">{SYS_SHORT[s]}</span><span className="visually-hidden">{SYSTEM_META[s].label}</span></th>)}</tr></thead>
            {agreed.map((x) => (
              <tbody key={x.theme}>
                <tr><th scope="rowgroup" colSpan={6}>{THEME_SHORT[x.theme]}</th></tr>
                {x.convergent.map((c) => <tr key={c.label}><th scope="row">{label(c.label, c.text)}</th>{RING_ORDER.map((s) => { const yes = c.systems.includes(s); return <td key={s}><i className={yes ? 'yes' : 'no'} aria-hidden="true" /><span className="visually-hidden">{yes ? tr('có', 'yes') : tr('không', 'no')}</span></td>; })}</tr>)}
              </tbody>
            ))}
          </table>
          <p className="hint">{tr(SYNTHESIS_NOTE, 'When several systems “agree”, that does not prove a statement is true: they all start from the same birth date, and many general descriptions fit almost everyone (the Barnum or Forer effect). Take this as an idea to think about.')}</p>
          </Fold>
          </>}
        </section>
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && <nav className="theme-sticky" aria-label={tr('Chọn chủ đề', 'Choose a theme')}>{chips(barRef)}</nav>}
      <section className="panel" aria-live="polite">
        <header className="panel-head">
          <h2>{themeTitle(sel)}</h2>
          <p className="lead">{THEME_ABOUT[sel]}</p>
        </header>
        {!systems.length && <p className="hint">{tr('Chưa hệ thống nào có luận giải cho chủ đề này.', 'No system has a reading for this theme yet.')}</p>}
        {systems.map((s, i) => <Fragment key={s}><h3 className="sys-group">{SYSTEM_META[s].label}</h3><Readings items={t.bySystem[s]!} showSystem lead={i === 0} /></Fragment>)}
      </section>
      </div>
    </div>
    </>
  );
}

/** Which readings belong to a chosen point of the Western chart: the point in its sign, in its house, and its aspects.
 *  The Sun also carries the dominant element; ASC and MC are the two angles. */
const KEY_OF: Record<string, string> = { TrueNode: 'node', MeanLilith: 'lilith' };
/** Order inside a point: its sign first, then its house, its aspects, and the chart-wide element last. */
const layer = (k: string) => (k.startsWith('western.house.') ? 1 : k.startsWith('western.aspect.') ? 2 : k.startsWith('western.element.') ? 3 : 0);
function westernOf(point: string) {
  if (point === 'ASC') return (k: string) => k.startsWith('western.asc.');
  if (point === 'MC') return (k: string) => k.startsWith('western.mc.');
  const b = point.toLowerCase(), own = KEY_OF[point];
  return (k: string) => (own ? k.startsWith(`western.${own}.`) : new RegExp(`^western\.(planet|outer)\.${b}\.|^western\.house\.${b}\.|^western\.aspect\.(.+\.)?${b}\.`).test(k))
    || (point === 'Sun' && k.startsWith('western.element.'));
}

const SYS_SHORT: Record<(typeof RING_ORDER)[number], string> = { tuvi: tr('Tử Vi', 'Purple Star'), western: tr('Bản đồ sao', 'Natal'), numerology: tr('Thần số', 'Num.'), matrix: tr('Ma trận', 'Matrix'), bazi: tr('Bát Tự', 'BaZi') };

/** One line on what each drum theme covers. */
const THEME_ABOUT: Record<Theme, string> = {
  core: tr('Con người bạn ở tầng sâu nhất: tính khí, động lực và cách bạn tự nhìn mình.', 'You at the deepest level: temperament, drive and how you see yourself.'),
  emotion: tr('Cách bạn cảm nhận, phản ứng và cần được an ủi.', 'How you feel, react and like to be comforted.'),
  mind: tr('Cách bạn suy nghĩ, học hỏi và nói ra điều mình nghĩ.', 'How you think, learn and say what you think.'),
  career: tr('Cách bạn làm việc, theo đuổi mục tiêu và vai trò bạn hợp.', 'How you work, pursue goals and the roles that suit you.'),
  money: tr('Cách bạn tạo ra, giữ và dùng nguồn lực.', 'How you make, keep and use resources.'),
  relationships: tr('Cách bạn yêu thương, kết nối và đi cùng người khác.', 'How you love, connect and walk with others.'),
  family: tr('Gốc rễ, mái ấm và những người thân thiết nhất.', 'Roots, home and the people closest to you.'),
  growth: tr('Những bài học và thử thách giúp bạn lớn lên.', 'The lessons and challenges that help you grow.'),
  now: tr('Không khí của năm đang xem và giai đoạn bạn đang đi qua.', 'The mood of the year shown and the period you are in.'),
};
/** One line on what each point of the Western chart stands for. */
const POINT_ABOUT: Record<string, string> = {
  Sun: tr('Mặt Trời là con người cốt lõi và ý chí sống của bạn.', 'The Sun is your core self and your will to live.'), Moon: tr('Mặt Trăng là cảm xúc, nhu cầu được an toàn và thói quen.', 'The Moon is your feelings, your need for safety and your habits.'),
  Mercury: tr('Sao Thủy là cách bạn nghĩ, học và trò chuyện.', 'Mercury is how you think, learn and talk.'), Venus: tr('Sao Kim là cách bạn yêu thương, kết bạn và cảm nhận cái đẹp.', 'Venus is how you love, befriend and sense beauty.'),
  Mars: tr('Sao Hỏa là cách bạn hành động, theo đuổi và tự vệ.', 'Mars is how you act, pursue and defend yourself.'), Jupiter: tr('Sao Mộc là nơi bạn mở rộng, lạc quan và gặp thuận lợi.', 'Jupiter is where you expand, stay hopeful and find luck.'),
  Saturn: tr('Sao Thổ là kỷ luật, trách nhiệm và những bài học đến chậm mà bền.', 'Saturn is discipline, duty and lessons that come slowly but last.'), Uranus: tr('Sao Thiên Vương là đổi mới và tự do, chung cho cả một thế hệ.', 'Uranus is change and freedom, shared by a whole generation.'),
  Neptune: tr('Sao Hải Vương là ước mơ và trí tưởng tượng, chung cho cả một thế hệ.', 'Neptune is dreams and imagination, shared by a whole generation.'), Pluto: tr('Sao Diêm Vương là biến đổi sâu, chung cho cả một thế hệ.', 'Pluto is deep transformation, shared by a whole generation.'),
  TrueNode: tr('Bắc Giao Điểm chỉ hướng bạn được mời lớn lên trong đời.', 'The North Node points the way you are invited to grow.'), MeanLilith: tr('Lilith là phần bản năng bạn từng phải giấu đi.', 'Lilith is the instinct you once had to hide.'),
  ASC: tr('Cung Mọc là ấn tượng đầu tiên bạn tạo ra và cách bạn bắt đầu mọi việc.', 'The Ascendant is the first impression you make and how you start things.'), MC: tr('Thiên đỉnh là hướng sự nghiệp và hình ảnh xã hội bạn hướng tới.', 'The Midheaven is your career direction and public image.'),
};

function WesternTab({ result, opts, onOpts }: { result: ComputeResult; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const w = result.western;
  // one point is always chosen (the Sun first), and only its readings show, as in Tử Vi, Thần số học and Bát Tự
  const [sel, setSelRaw] = useState<string>('Sun');
  const [build, setBuild] = useState(false);
  const [glyphsOn, setGlyphs] = useState(false);
  /** "Song Tử", or "Song Tử hoặc Cự Giải" when the birth time is unknown and the planet changes sign that day. */
  const signOf = (p: { body: string; signName: string }) => { const c = result.signChange[p.body]; return c ? `${sign(c[0])} ${tr('hoặc', 'or')} ${sign(c[1])}` : signName(p.signName); };
  const points = [...w.positions.filter((p) => p.body !== 'MeanNode').map((p) => ({ id: p.body, name: body(p.body, p.name).replace(/ \(.*\)$/, ''), glyph: GLYPH[p.body] ?? '', sign: signOf(p), house: p.house })),
    ...(w.angles ? [{ id: 'ASC', name: tr('Cung Mọc', 'Ascendant'), glyph: 'AC', sign: SIGN(w.angles.asc), house: 1 }, { id: 'MC', name: tr('Thiên đỉnh', 'Midheaven'), glyph: 'MC', sign: SIGN(w.angles.mc), house: w.angles.mcHouse }] : [])];
  const cur = points.find((p) => p.id === sel) ?? points[0]!;
  const { phone, readRef, barRef, reveal } = usePinnedStrip(cur.id);
  const pick = (id: string | null, fromChart = true) => { if (id) { setSelRaw(id); reveal(fromChart); } };
  const setSel = (id: string | null) => pick(id, true);
  const dignified = w.positions.filter((p) => p.dignity && !result.signChange[p.body]);
  const of = westernOf(cur.id);
  const items = [...result.readings.filter((r) => r.system === 'western'), ...result.westernMore].filter((r) => of(r.requestedKey))
    .sort((a, b) => layer(a.requestedKey) - layer(b.requestedKey));
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="wheel-h">
        <h3 className="card-title" id="wheel-h">{tr('Bản đồ sao', 'Natal chart')} <span className="card-sub">{tr('bầu trời lúc bạn sinh', 'the sky when you were born')}</span></h3>
        <Wheel chart={w} selected={cur.id} onSelect={setSel} showConstruction={build} glyphs={glyphsOn} />
        <p className="chart-cap">{tr('Bấm vào một hành tinh để xem chi tiết', 'Press a planet for details')}</p>
        <div className="legend legend-pills wheel-legend" style={{ justifyContent: 'center', marginTop: 8 }} aria-label={tr('Màu các cung theo nguyên tố', 'Sign colours by element')}><span className="legend-title"><span className="long">{tr('Màu cung theo nguyên tố:', 'Sign colour by element:')}</span><span className="short">{tr('Nguyên tố:', 'Elements:')}</span></span>{ELEMENT_NAME.map((n, i) => <span key={n} style={{ '--c': ELEMENT_FILL[i] } as CSSProperties}><i className="dot" />{n}</span>)}</div>
        </section>
        <ExpertOptions current={`${tr('Hệ nhà', 'Houses')} ${HOUSE_LABEL[opts.houseSystem]}`}>
          <label>{tr('Hệ nhà', 'House system')}{' '}<select value={opts.houseSystem} onChange={(e) => onOpts({ ...opts, houseSystem: e.target.value as ChartOptions['houseSystem'] })} style={{ width: 'auto', minHeight: 34 }}>
            <option value="placidus">Placidus</option><option value="wholeSign">Whole Sign</option><option value="equal">Equal</option></select></label>
          <p className="hint">{tr('Ba cách chia 12 nhà khác nhau. Đổi hệ nhà chỉ làm các nhà xê dịch, vị trí hành tinh giữ nguyên.', 'Three ways to divide the twelve houses. Changing it moves the houses only; the planets stay where they are.')}</p>
          <label className="switch"><input type="checkbox" checked={glyphsOn} onChange={(e) => setGlyphs(e.target.checked)} />{tr('Ký hiệu và độ trên vòng (☉ 0°16′)', 'Glyphs and degrees on the wheel (☉ 0°16′)')}</label>
          <label className="switch"><input type="checkbox" checked={build} onChange={(e) => setBuild(e.target.checked)} disabled={!w.angles} />{tr('Hiện đường dựng (ASC, MC, vạch 10°)', 'Show construction (ASC, MC, 10° ticks)')}</label>
        </ExpertOptions>
        <GuideBox id="western" {...GUIDES.western} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label={tr('Chọn hành tinh hoặc điểm', 'Choose a planet or point')}>
          <ul className="theme-list" ref={barRef}>
            {points.map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === cur.id} onClick={() => pick(p.id, false)}><span className="glyph" aria-hidden="true">{p.glyph}</span>{p.name}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head"><h2>{cur.name}</h2><p className="lead">{POINT_ABOUT[cur.id] ?? ''} {tr('Ở', 'In')} {cur.sign}{cur.house ? `, ${tr('nhà', 'house')} ${cur.house} (${HOUSES[cur.house - 1]})` : ''}.</p></header>
        {w.warnings.map((x) => <p key={x.code} className="callout warn">{engineLine(x.message)}</p>)}
        <h3 className="section-title">{tr('Luận giải', 'Readings')}</h3>
        {result.signChange[cur.id] && <p className="callout">{tr(`Không rõ giờ sinh, mà trong ngày này ${cur.name} chuyển cung: ${cur.sign}. NurtuRealm không đoán cung nào là của bạn; hãy nhập giờ sinh nếu bạn tìm được.`, `The birth time is unknown, and this point changes sign on that day (${cur.name}: ${cur.sign}). NurtuRealm does not guess which one is yours; add the birth time if you can find it.`)}</p>}
        <Readings items={items} />
        <section className="card" aria-labelledby="pos-h">
        <h3 className="card-title" id="pos-h">{tr('Vị trí các hành tinh', 'Planet positions')} <span className="card-sub">{tr('bấm một dòng để xem luận giải của điểm đó', 'press a row for that point’s readings')}</span></h3>
        <table className="data pos">
          <thead><tr><th>{tr('Điểm', 'Point')}</th><th>{tr('Cung', 'Sign')}</th><th className="num">{tr('Độ', 'Degree')}</th><th className="num">{tr('Nhà', 'House')}</th></tr></thead>
          <tbody>
            {w.positions.filter((p) => p.body !== 'MeanNode').map((p) => (
              <tr key={p.body} aria-selected={cur.id === p.body} onClick={() => pick(p.body)} style={{ cursor: 'pointer', background: cur.id === p.body ? 'var(--bronze-soft)' : undefined }}>
                <td><span className="glyph" aria-hidden="true">{GLYPH[p.body]}</span>{body(p.body, p.name)}{p.retrograde && !p.body.includes('Node') ? tr(' (nghịch hành)', ' (retrograde)') : ''}</td><td>{signOf(p)}</td><td className="num">{result.signChange[p.body] ? '—' : fmtDeg(p.lon)}</td><td className="num">{p.house ?? '—'}</td>
              </tr>
            ))}
            {w.angles && <><tr aria-selected={cur.id === 'ASC'} onClick={() => pick('ASC')} style={{ cursor: 'pointer', background: cur.id === 'ASC' ? 'var(--bronze-soft)' : undefined }}><td>{tr('Cung Mọc (ASC)', 'Ascendant (ASC)')}</td><td>{SIGN(w.angles.asc)}</td><td className="num">{fmtDeg(w.angles.asc)}</td><td className="num">1</td></tr>
              <tr aria-selected={cur.id === 'MC'} onClick={() => pick('MC')} style={{ cursor: 'pointer', background: cur.id === 'MC' ? 'var(--bronze-soft)' : undefined }}><td>{tr('Thiên đỉnh (MC)', 'Midheaven (MC)')}</td><td>{SIGN(w.angles.mc)}</td><td className="num">{fmtDeg(w.angles.mc)}</td><td className="num">{w.angles.mcHouse}</td></tr></>}
          </tbody>
        </table>
        <Meanings title={tr('Cung, độ và 12 nhà nghĩa là gì?', 'What do sign, degree and house mean?')} items={[
          [tr('Cung', 'Sign'), tr('“Phong cách” của hành tinh.', 'The “style” of the planet.')], [tr('Nhà', 'House'), tr('“Nơi trong cuộc sống” mà phong cách ấy hiện ra.', 'The “part of life” where that style shows.')], [tr('Độ', 'Degree'), tr('Vị trí bên trong cung, từ 0° đến 30°.', 'The place inside the sign, from 0° to 30°.')],
          ...HOUSES.map((h, i): [string, string] => [`${tr('Nhà', 'House')} ${i + 1}`, h[0]!.toUpperCase() + h.slice(1)])]} />
        </section>
        <DetailTables what={tr('góc chiếu, chủ tinh các nhà, nguyên tố, vị thế', 'aspects, house rulers, elements, dignities')}>
        <section className="card"><h3 className="card-title">{tr('Bảng góc chiếu', 'Aspect grid')}</h3><AspectGrid chart={w} /></section>
        <section className="card"><h3 className="card-title">{tr('Chủ tinh các nhà', 'House rulers')}</h3><HouseRulers chart={w} /></section>
        <section className="card"><h3 className="card-title">{tr('Cân bằng nguyên tố và tính chất', 'Balance of elements and modalities')}</h3><Balance chart={w} unsure={w.positions.filter((p) => result.signChange[p.body] && !/Node|Lilith/.test(p.body)).map((p) => body(p.body, p.name))} /></section>
        <section className="card"><h3 className="card-title">{tr('Vị thế hành tinh', 'Planet dignities')}</h3>
        {dignified.length ? <dl className="facts">{dignified.map((p) => <Fragment key={p.body}><dt>{body(p.body, p.name)}</dt><dd>{dignity(p.dignity!)}</dd></Fragment>)}</dl> : <p className="hint">{tr('Không hành tinh nào ở vị thế đặc biệt.', 'No planet has a special dignity.')}</p>}
        <Fold title={tr('Vị thế nghĩa là gì?', 'What is a dignity?')}><p className="hint">{tr('Miếu (hành tinh ở cung nó cai quản), Vượng (cung nó phát huy tốt), Tù và Hãm (hai cung đối diện, nơi nó khó thể hiện). Hành tinh không có trong danh sách là bình thường.', 'Domicile (the planet in the sign it rules), exaltation (where it does well), detriment and fall (the opposite signs, where it struggles). A planet not listed is simply neutral.')}</p></Fold></section>
        </DetailTables>
        <HowBox lines={[...w.method.map(engineLine), `${tr('Thời điểm UTC', 'UTC time')}: ${result.moment.utc.replace('T', ' ').slice(0, 16)} (${zoneName(result.moment.zone)}).`]} />
      </section>
      </div>
    </div>
  );
}
const SIGN = (lon: number) => sign(Math.floor(lon / 30));

/** "23:00–01:00" for the hour branch i (0 = Tý). */
const hourSpan = (i: number) => [2 * i + 23, 2 * i + 25].map((h) => `${String(h % 24).padStart(2, '0')}:00`).join('–');
const HOUR_NAMES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const PALACE_SLUG: Record<string, string> = {
  'Mệnh': 'menh', 'Phụ mẫu': 'phu_mau', 'Phúc đức': 'phuc_duc', 'Điền trạch': 'dien_trach', 'Quan lộc': 'quan_loc', 'Nô bộc': 'no_boc',
  'Thiên di': 'thien_di', 'Tật ách': 'tat_ach', 'Tài bạch': 'tai_bach', 'Tử tức': 'tu_tuc', 'Phu thê': 'phu_the', 'Huynh đệ': 'huynh_de',
};
type Rel = NonNullable<ComputeResult['tuvi']>['palaces'][number]['menhRelation'];
const REL_TEXT: Record<Rel, (menh: string, cung: string) => string> = {
  hoa: (m) => tr(`cùng hành ${m}: hòa hợp`, `both ${el(m)}: in harmony`),
  menh_sinh_cung: (m, c) => tr(`${m} sinh ${c}: bạn nuôi dưỡng lĩnh vực này`, `${el(m)} feeds ${el(c)}: you nourish this area`),
  cung_sinh_menh: (m, c) => tr(`${c} sinh ${m}: lĩnh vực này nâng đỡ bạn`, `${el(c)} feeds ${el(m)}: this area supports you`),
  menh_khac_cung: (m, c) => tr(`${m} khắc ${c}: bạn muốn chủ động ở đây`, `${el(m)} controls ${el(c)}: you want to lead here`),
  cung_khac_menh: (m, c) => tr(`${c} khắc ${m}: nơi cần rèn luyện`, `${el(c)} controls ${el(m)}: a place to train`),
};
type Star = NonNullable<ComputeResult['tuvi']>['palaces'][number]['stars'][number];
function StarList({ title, stars, plain = true }: { title: string; stars: Star[]; plain?: boolean }) {
  if (!stars.length) return null;
  return (
    <div className="star-list">
      <h4>{title}</h4>
      <ul>
        {stars.map((s) => (
          <li key={s.key}>
            <b style={isHoa(s.key) ? { color: 'var(--bronze)' } : { color: EL_VAR[s.element] }}>{starName(s.name)}</b>
            <span className="hint"> · {el(s.element)}{s.brightness ? ` · ${bright(BRIGHT[s.brightness]!)}` : ''}</span>
            {plain && <span className="star-plain">{starPlain(s.key, s.kind, TUVI_GLOSSARY)}{s.brightness ? tr(` Độ sáng ${TUVI_GLOSSARY.brightness[s.brightness]}.`, ` Brightness: ${bright(BRIGHT[s.brightness]!)}.`) : ''}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
/** The minor stars as one line of names, each in its element's colour. */
function StarNames({ title, stars }: { title: string; stars: Star[] }) {
  return stars.length > 0 && <p className="star-names"><b>{title}</b>{stars.map((s) => <span key={s.key} style={{ color: isHoa(s.key) ? 'var(--bronze)' : EL_VAR[s.element] }}>{starName(s.name)}</span>)}</p>;
}
function TuviTab({ result, opts, onOpts }: { result: ComputeResult; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const t = result.tuvi;
  // steps from the Mệnh palace, not a branch: another birth hour moves the palaces, and the reader stays on the same one
  const [sel, setSel] = useState(0);
  const [annualOn, setAnnual] = useState(false);
  // Phones: one palace at a time, as on desktop, with the twelve palace names pinned at the top of the screen.
  // A tap on the board jumps down to the palace; a tap on the pinned strip from further down returns to its start.
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const pick = (b: number, fromBoard = true) => { setSel((b - t!.menhPalace + 12) % 12); reveal(fromBoard); };
  const hourPicker = (
    <div className="hours" role="group" aria-label={tr('Chọn giờ sinh cho Tử Vi', 'Choose a birth hour for Purple Star')}>
      {HOUR_NAMES.map((h, i) => <button key={h} type="button" className="btn" aria-pressed={opts.tuviHour === i} onClick={() => onOpts({ ...opts, tuviHour: i })}>{branchName(h)} <small>{hourSpan(i)}</small></button>)}
    </div>
  );
  if (!t) return (
    <section className="panel" style={{ maxWidth: 640 }}>
      <h2>{tr('Tử Vi cần giờ sinh', 'Purple Star needs the birth time')}</h2>
      <p className="lead">{tr('Lá số Tử Vi an sao theo giờ sinh. Bạn có thể chọn một giờ để xem thử, hoặc xem lần lượt từng giờ.', 'Its stars are placed by the birth hour. You can pick an hour to try, or go through them one by one.')}</p>
      {hourPicker}
    </section>
  );
  const pal = t.palaces[(t.menhPalace + sel) % 12]!;
  const info = TUVI_GLOSSARY.palaces[PALACE_SLUG[pal.name]!]!;
  const set = <K extends keyof ChartOptions>(k: K, v: ChartOptions[K]) => onOpts({ ...opts, [k]: v });
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="board-h">
        <h3 className="card-title" id="board-h">{tr('Lá số', 'Chart')} <span className="card-sub">{tr('12 cung', '12 palaces')} · {tr(t.cuc.name, `Cuc: ${el(t.cuc.element)} ${t.cuc.number}`)}</span></h3>
        <TuviBoard chart={t} selected={pal.branch} onSelect={pick} showAnnual={annualOn} hint={tr('Bấm vào một cung để xem chi tiết', 'Press a palace for details')} />
        {!result.moment.timeKnown && <><p className="hint" style={{ marginTop: 12 }}>{tr(`Không rõ giờ sinh: đang xem giờ ${t.hour}. Chọn giờ khác:`, `Birth time unknown: showing the ${branchName(t.hour)} hour. Choose another:`)}</p>{hourPicker}</>}
        </section>
        <ExpertOptions current={`${tr('Tứ Hóa', 'Transformations')} ${TUHOA_LABEL[opts.tuHoa]} · ${tr('Khôi Việt', 'Khôi and Việt stars')} ${KHOIVIET_LABEL[opts.khoiViet]}${t.lunar.leap ? ` · ${tr('tháng nhuận', 'leap month')} ${opts.leapMonth === 'same' ? tr('như tháng thường', 'as a normal month') : tr('chia ở ngày 16', 'split at day 16')}` : ''}`}>
          <label>{tr('Tứ Hóa', 'Four Transformations')}{' '}<select value={opts.tuHoa} onChange={(e) => set('tuHoa', e.target.value as ChartOptions['tuHoa'])} style={{ width: 'auto', minHeight: 34 }}><option value="vietnam">{tr('Phổ biến ở Việt Nam', 'Common in Vietnam')}</option><option value="thienLuong">{tr('Theo cụ Thiên Lương', 'After Thiên Lương')}</option></select></label>
          <label>{tr('Khôi Việt', 'Khôi and Việt stars')}{' '}<select value={opts.khoiViet} onChange={(e) => set('khoiViet', e.target.value as ChartOptions['khoiViet'])} style={{ width: 'auto', minHeight: 34 }}><option value="verse">{tr('Theo câu “Giáp Mậu Canh…”', 'By the verse “Giáp Mậu Canh…”')}</option><option value="canhTan">{tr('Theo câu “Canh Tân phùng Mã Hổ”', 'By the verse “Canh Tân phùng Mã Hổ”')}</option><option value="thienLuong">{tr('Theo Thiên Lương', 'After Thiên Lương')}</option></select></label>
          {t.lunar.leap && <label>{tr('Tháng nhuận', 'Leap month')}{' '}<select value={opts.leapMonth} onChange={(e) => set('leapMonth', e.target.value as ChartOptions['leapMonth'])} style={{ width: 'auto', minHeight: 34 }}><option value="same">{tr('Tính như tháng thường', 'Count as a normal month')}</option><option value="split15">{tr('Từ ngày 16 tính tháng sau', 'From day 16, the next month')}</option></select></label>}
          <p className="hint">{tr('Các trường phái Tử Vi khác nhau ở vài điểm này. Mặc định là cách phổ biến nhất ở Việt Nam.', 'Purple Star schools differ on these points. The default is the most common Vietnamese practice.')}</p>
          {t.annual && <label className="switch"><input type="checkbox" checked={annualOn} onChange={(e) => setAnnual(e.target.checked)} />{tr('Hiện lưu niên năm', 'Show the annual chart of')} {t.annual.year} ({ganzhi(t.annual.canChi)}){tr(': đại hạn, tiểu hạn, lưu sao, Lưu Tứ Hóa', ': 10-year and yearly palaces, annual stars and transformations')}</label>}
        </ExpertOptions>
        <GuideBox id="tuvi" title={tr('Cách đọc lá số Tử Vi', 'How to read the Purple Star chart')} intro={tr('Chọn một cung trên bảng để xem cung đó nói về điều gì, các sao trong cung có ý nghĩa ra sao, và quan hệ ngũ hành với Bản mệnh của bạn.', 'Choose a palace on the board to see what it covers, what its stars mean, and how its element relates to your birth element.')} terms={TUVI_GLOSSARY.terms} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label={tr('Chọn cung', 'Choose a palace')}>
          <ul className="theme-list" ref={barRef}>
            {[...t.palaces].sort((a, b) => ((a.branch - t.menhPalace + 12) % 12) - ((b.branch - t.menhPalace + 12) % 12)).map((p) => (
              <li key={p.branch}><button type="button" aria-pressed={p.branch === pal.branch} onClick={() => pick(p.branch, false)}>{palace(p.name)}</button></li>
            ))}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head">
          <h2><span className="tv-chip big-chip">{palace(pal.name)}</span> <span className="h-sub">{tr(`cung ${pal.stem} ${pal.branchName}`, ganzhi(`${pal.stem} ${pal.branchName}`))}</span></h2>
          <p className="lead">{info.plain}</p>
        </header>
        {t.annual && <p className="callout annual-callout"><b>{tr('Năm', 'Year')} {t.annual.year}</b> ({t.annual.age} {tr('tuổi mụ', 'by the East Asian count')}): {t.annual.daiHanPalace < 0 ? (t.annual.age < Math.min(...t.palaces.map((p) => p.daiHan)) ? tr('chưa vào đại hạn đầu tiên', 'the first 10-year period has not started') : tr('đã qua các đại hạn trên lá số', 'past the 10-year periods on the chart')) : `${tr('đại hạn tại cung', '10-year period in')} ${palace(t.palaces[t.annual.daiHanPalace]!.name)}`}, {tr('tiểu hạn tại cung', 'this year in')} {palace(t.palaces[t.annual.tieuHanPalace]!.name)}.</p>}
        <PalaceBody result={result} pal={pal} />
        <HowBox lines={t.method.map(engineLine)} />
      </section>
      </div>
    </div>
  );
}

type Palace = NonNullable<ComputeResult['tuvi']>['palaces'][number];
/** One palace explained: what it covers, its facts, readings and stars (desktop panel and phone list alike). */
function PalaceBody({ result, pal }: { result: ComputeResult; pal: Palace }) {
  const t = result.tuvi!;
  const info = TUVI_GLOSSARY.palaces[PALACE_SLUG[pal.name]!]!;
  const plain = pal.name !== 'Tật ách'; // the Health palace is not read, so its stars are listed without meanings
  const items = result.readings.filter((r) => r.system === 'tuvi' && (r.context.includes(`cung ${pal.name}`) || r.context.startsWith(`Cung ${pal.name}`)));
  const good = pal.stars.filter((s) => s.kind < 10), hard = pal.stars.filter((s) => s.kind >= 10);
  const GOOD = tr('Sao hỗ trợ', 'Helpful stars'), HARD = tr('Sao thử thách', 'Challenging stars');
  return (
    <>
      <h3 className="section-title">{tr('Luận giải', 'Readings')}</h3>
      {!plain ? <p className="hint">{tr('NurtuRealm không luận giải cung Tật ách: các hệ thống này không phải là căn cứ về sức khoẻ.', 'NurtuRealm does not read the Health palace: these systems are no basis for health matters.')}</p>
        : items.length ? <Readings items={items} /> : <p className="hint">{tr('Dưới đây là ý nghĩa của từng sao trong cung này.', 'Below is what each star in this palace means.')}</p>}

      <section className="card" aria-labelledby={`stars-${pal.branch}`}>
      <h3 className="card-title" id={`stars-${pal.branch}`}>{tr(`Các sao trong cung ${pal.name}`, `Stars in the ${palace(pal.name)} palace`)}</h3>
      <StarList title={tr('Chính tinh', 'Major stars')} stars={pal.majorStars} plain={plain} />
      {plain && pal.majorStars.length === 0 && <p className="hint">{TUVI_GLOSSARY.terms.find((x) => x.id === 'vo_chinh_dieu')!.plain}</p>}
      <StarNames title={GOOD} stars={good} />
      <StarNames title={HARD} stars={hard} />
      {(pal.tuan || pal.triet) && <p className="hint" style={{ marginTop: 8 }}><b>{[pal.tuan && tr('Tuần', 'Pause'), pal.triet && tr('Triệt', 'Cut')].filter(Boolean).join(tr(' và ', ' and '))}:</b> {TUVI_GLOSSARY.terms.find((x) => x.id === 'tuan_triet')!.plain}</p>}
      {pal.stars.length > 0 && <Fold key={pal.branch} open={plain && !items.length} title={plain ? tr('Từng sao nghĩa là gì?', 'What does each star mean?') : tr('Hành và độ sáng của từng sao', 'Element and brightness of each star')}>
        <StarList title={GOOD} stars={good} plain={plain} />
        <StarList title={HARD} stars={hard} plain={plain} />
      </Fold>}
      <Fold title={tr('Thông tin cung', 'About this palace')}>
      <p className="palace-detail">{info.detail}</p>
      <dl className="facts">
        <dt>{tr('Ngũ hành của cung', 'Element of the palace')}</dt><dd><i className="dot" style={{ background: EL_VAR[pal.element] }} aria-hidden="true" /> {el(pal.element)} · {pal.yang ? tr('dương', 'yang') : tr('âm', 'yin')}</dd>
        <dt>{tr('So với Bản mệnh', 'Against the birth element')} ({el(t.banMenh.element)})</dt><dd>{REL_TEXT[pal.menhRelation](t.banMenh.element, pal.element)}</dd>
        <dt>{tr('Chính tinh', 'Major stars')}</dt><dd>{pal.majorStars.map((s) => starName(s.name)).join(', ') || tr('Vô chính diệu', 'No major star')}</dd>
        <dt>{tr('Đại hạn', '10-year period')}</dt><dd>{pal.daiHan}–{pal.daiHan + 9} {tr('tuổi', 'years old')}</dd>
        <dt>{tr('Tiểu hạn rơi vào cung này', 'Years that fall here')}</dt><dd>{tr(`năm ${pal.tieuHan}`, `${branchName(pal.tieuHan)} years`)}</dd>
      </dl>
      </Fold>
      </section>
    </>
  );
}

const PHASE_ICON: Record<string, string> = { Mộc: 'moc', Hỏa: 'hoa', Thổ: 'tho', Kim: 'kim', Thủy: 'thuy' };
// Hán glyphs only load when shown.
const loadHan = () => import('../fonts/han.css');
function BaziTab({ result }: { result: ComputeResult }) {
  const b = result.bazi;
  // Hán labels are optional (brief §8); off by default so the CJK font only loads on request.
  const [hanOn, setHan] = useState(false);
  useEffect(() => { if (hanOn) void loadHan(); }, [hanOn]);
  const [pil, setPil] = useState<PillarKey>('day');
  const { phone, readRef, barRef, reveal } = usePinnedStrip(pil);
  const pickPillar = (k: PillarKey, fromChart = true) => { setPil(k); reveal(fromChart); };
  const PILLAR_VI: Record<PillarKey, string> = { year: tr('năm', 'year'), month: tr('tháng', 'month'), day: tr('ngày', 'day'), hour: tr('giờ', 'hour') };
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="bz-pillars-h">
          <h3 className="card-title" id="bz-pillars-h">{tr('Tứ trụ', 'Four Pillars')}</h3>
          <Pillars chart={b} showHan={hanOn} detail={false} selected={pil} onSelect={pickPillar} />
          <p className="chart-cap">{tr('Bấm vào một trụ để xem chi tiết', 'Press a pillar for details')}</p>
        </section>
        <section className="card" aria-labelledby="bz-luck-h">
          <h3 className="card-title" id="bz-luck-h">{tr('Đại vận', 'Luck pillars')} <span className="card-sub">{b.luck.forward ? tr('thuận', 'forward') : tr('nghịch', 'backward')} · {tr('khởi vận', 'starts after')} {b.luck.start.years} {tr('năm', 'y')} {b.luck.start.months} {tr('tháng', 'm')}</span></h3>
          <LuckBand chart={b} year={b.annual?.year ?? new Date().getFullYear()} plain={result.plain.luck} />
        </section>
        <ExpertOptions current={hanOn ? tr('có chữ Hán', 'with Chinese characters') : tr('không có chữ Hán', 'without Chinese characters')}>
          <label className="switch"><input type="checkbox" checked={hanOn} onChange={(e) => setHan(e.target.checked)} />{tr('Hiện chữ Hán', 'Show Chinese characters')}</label>
        </ExpertOptions>
        <GuideBox id="bazi" {...GUIDES.bazi} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label={tr('Chọn trụ', 'Choose a pillar')}>
          <ul className="theme-list" ref={barRef}>
            {(['year', 'month', 'day', 'hour'] as const).filter((k) => b.pillars[k]).map((k) => <li key={k}><button type="button" aria-pressed={k === pil} onClick={() => pickPillar(k, false)}>{tr(`Trụ ${PILLAR_VI[k]} ${b.pillars[k]!.name}`, `${PILLAR_VI[k][0]!.toUpperCase()}${PILLAR_VI[k].slice(1)}: ${ganzhi(b.pillars[k]!.name)}`)}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head"><h2>{tr(`Nhật chủ ${b.dayMaster.stem} ${b.dayMaster.element}`, `Day master: ${stemName(b.dayMaster.stem)}`)}</h2><p className="lead">{tr('Nhật chủ đại diện cho bạn.', 'The day master stands for you.')} {b.strength.verdict === 'vượng' ? tr('Của bạn vượng, tức là mạnh: nhiều phần trong lá số nâng đỡ nó.', 'Yours is strong: much of the chart supports it.') : tr('Của bạn nhược, tức là nhẹ: ít phần trong lá số nâng đỡ nó.', 'Yours is weak: little of the chart supports it.')} {tr('Đây không phải khen hay chê.', 'This is not praise or criticism.')}</p>
          <p className="lead" id="dm-grow">{tr('Để cân bằng, bạn có thể nuôi thêm:', 'For balance, you could grow:')}</p>
          <ul className="dm-grow" aria-labelledby="dm-grow">{b.usefulElements.elements.map((e) => { const [first, ...rest] = ELEMENT_ABOUT[e]!.split(','); return <li key={e}><Picto name={PHASE_ICON[e]!} /><span><b>{el(e)}</b> {first}{rest.length > 0 && <span className="visually-hidden">,{rest.join(',')}</span>}</span></li>; })}</ul></header>
        {result.monthPillarChange && <p className="callout">{tr('Không rõ giờ sinh, mà ngày này là ngày đổi tiết khí: trụ tháng (có khi cả trụ năm) còn tuỳ vào giờ sinh. Lá số đang tính theo 12:00.', 'The birth time is unknown, and a new solar month starts on that day: the month pillar (sometimes the year pillar too) depends on the hour. This chart is drawn for 12:00.')}</p>}
        <PillarCard chart={b} k={pil} />
        {(result.baziPillars[pil] ?? []).length > 0 && <Readings items={result.baziPillars[pil]!} />}
        <section className="card bz-elements" aria-labelledby="bz-el-h">
          <h3 className="card-title" id="bz-el-h">{tr('Ngũ hành trong lá số', 'The five elements in the chart')}</h3>
          <div className="bz-el-body">
            <ElementRing chart={b} />
            <div>
              <ElementLegend chart={b} />
              <p className="hint">{tr('Thanh càng dài, hành đó càng nhiều trong lá số.', 'The longer the bar, the more of that element in the chart.')}{Object.entries(b.elements).filter(([, n]) => n === 0).map(([e]) => e).length ? ` ${tr('Thiếu hành', 'Missing:')} ${Object.entries(b.elements).filter(([, n]) => n === 0).map(([e]) => el(e)).join(', ')}.` : ''}</p>
            </div>
          </div>
        </section>
        <h3 className="section-title">{tr('Luận giải', 'Readings')}</h3>
        <Readings items={result.readings.filter((r) => r.system === 'bazi')} />
        <DetailTables what={tr('tàng can, nạp âm, trường sinh, hợp và xung', 'hidden stems, element images, life stages, combinations')}>
        <section className="card"><h3 className="card-title">{tr('Tứ trụ đầy đủ', 'The full Four Pillars')}</h3><Pillars chart={b} showHan={hanOn} /></section>
        <h3 className="section-title">{tr('Hợp, xung trong lá số', 'Combinations and clashes')}</h3>
        <Relations chart={b} />
        <Fold title={tr('Đọc bảng này thế nào?', 'How do I read this?')}><p className="hint">{tr('Quan hệ giữa can và chi của bốn trụ. Hợp là hai chữ gắn kết, có thể hóa thành một hành; xung, hình, hại, phá là hai chữ va chạm, làm nhau yếu đi. “Vô ân”, “trì thế”, “vô lễ” chỉ là tên cổ của ba nhóm hình, không phải lời chê.', 'Relations between the stems and branches of the four pillars. A combination binds two characters, sometimes into one element; clashes, punishments, harms and breaks set two against each other and weaken both. “Ungrateful”, “power” and “rude” are only old names for three groups, not a judgement of you.')}</p></Fold>
        </DetailTables>
        <HowBox lines={b.method.map(engineLine)} />
      </section>
      </div>
    </div>
  );
}

function NumerologyTab({ result, onEdit, opts, onOpts }: { result: ComputeResult; onEdit: () => void; opts: ChartOptions; onOpts: (o: ChartOptions) => void }) {
  const n = result.numerology;
  const [sel, setSel] = useState('lifePath');
  const [grid, setGridRaw] = useState<'birth' | 'name' | 'combined'>('birth');
  // a cell of the 3×3 chart narrows its readings to that number and the arrows through it; tap again for all
  const [cell, setCell] = useState<number | null>(null);
  const gridRef = useRef<HTMLHeadingElement>(null);
  const setGrid = (g: typeof grid) => { setGridRaw(g); setCell(null); };
  // Phones: the numbers and each 3×3 chart are separate views, switched from a bar that stays at the top of the screen.
  const [charts, setCharts] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const show = (g: typeof grid | null) => {
    setCharts(g !== null);
    if (g) setGrid(g);
    requestAnimationFrame(() => { const el = bodyRef.current; if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); });
  };
  const pickCell = (d: number) => {
    setCell((c) => (c === d ? null : d));
    const el = gridRef.current;
    if (el && (el.getBoundingClientRect().top > innerHeight - 120 || el.getBoundingClientRect().top < 0)) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const { phone, readRef, barRef, reveal } = usePinnedStrip(sel);
  const pick = (k: string, fromChart = true) => { setSel(k); reveal(fromChart); };
  // labelVi matches the readings' context (Vietnamese in the data); label is what the reader sees
  const labelVi: Record<string, string> = { lifePath: 'Số Đường đời', soulUrge: 'Số Linh hồn', expression: 'Số Sứ mệnh', personality: 'Số Nhân cách', attitude: 'Số Thái độ', birthday: 'Số Ngày sinh', maturity: 'Số Trưởng thành', personalYear: 'Năm cá nhân' };
  const label: Record<string, string> = LANG === 'en' ? { lifePath: 'Life path', soulUrge: 'Soul urge', expression: 'Expression', personality: 'Personality', attitude: 'Attitude', birthday: 'Birthday', maturity: 'Maturity', personalYear: 'Personal year' } : labelVi;
  const items = useMemo(() => result.readings.filter((r) => r.system === 'numerology' && r.context.startsWith(labelVi[sel]!)), [result, sel]);
  if (!n) return (
    <section className="panel" style={{ maxWidth: 640 }}>
      <h2>{tr('Thần số học cần họ tên', 'Numerology needs the full name')}</h2>
      <p className="lead">{tr('Các chỉ số Sứ mệnh, Linh hồn và Nhân cách tính từ họ tên khai sinh đầy đủ. Họ tên chỉ dùng trên máy của bạn.', 'The Expression, Soul urge and Personality numbers come from the full birth name. The name stays on your device.')}</p>
      <button type="button" className="btn primary" onClick={onEdit}>{tr('Thêm họ tên', 'Add the name')}</button>
    </section>
  );
  const num = (n as unknown as Record<string, { value: number; display: string; steps: string }>)[sel]!;
  const gridCard = (
        <section className="card" aria-label={GRID_LABEL[grid]}>
        <h3 className="card-title">{GRID_LABEL[grid]}</h3>
        {!phone && <div className="seg bgrid-seg" role="radiogroup" aria-label={tr('Chọn biểu đồ', 'Choose a chart')}>
          {(['birth', 'name', 'combined'] as const).map((g) => <label key={g}><input type="radio" name="bgrid" checked={grid === g} onChange={() => setGrid(g)} />{GRID_SHORT[g]}</label>)}
        </div>}
        <BirthGrid chart={grid === 'birth' ? n.chart : grid === 'name' ? n.nameChart : n.combinedChart} label={GRID_LABEL[grid]} source={GRID_SOURCE[grid]} selected={cell} onPick={pickCell} />
        <p className="chart-cap">{tr('Bấm vào một ô để xem ý nghĩa con số và các mũi tên đi qua nó', 'Press a cell for its number and the arrows through it')}</p>
        </section>
  );
  const all = result.numerologyGrids?.[grid] ?? [];
  const shown = cell ? all.filter((r) => r.requestedKey.startsWith(`numerology.grid.${cell}.`) || (r.requestedKey.startsWith('numerology.arrow.') && r.requestedKey.split('.')[3]!.split('-').includes(String(cell)))) : all;
  const gridReadings = (
    <>
            {cell !== null && <p className="hint" style={{ marginTop: phone ? 12 : -6, marginBottom: 10 }}>{tr(`Số ${cell} và các mũi tên đi qua ô này.`, `Number ${cell} and the arrows through this cell.`)} <button type="button" className="linklike" onClick={() => setCell(null)}>{tr('Xem cả biểu đồ', 'Show the whole chart')}</button></p>}
            {shown.length ? <Readings items={shown} /> : <p className="hint">{tr(`Ô ${cell} trống và không có mũi tên nào đi qua.`, `Cell ${cell} is empty and no arrow runs through it.`)}</p>}
    </>
  );
  return (
    <>
    {phone && (
      <div className="num-view"><div className="seg" role="radiogroup" aria-label={tr('Chọn chỉ số hoặc biểu đồ', 'Choose the numbers or a chart')}>
        <label><input type="radio" name="numview" checked={!charts} onChange={() => show(null)} />{tr('Chỉ số', 'Numbers')}</label>
        {(['birth', 'name', 'combined'] as const).map((g) => <label key={g}><input type="radio" name="numview" checked={charts && grid === g} onChange={() => show(g)} />{GRID_SHORT[g]}</label>)}
      </div></div>
    )}
    <div className="num-body" ref={bodyRef}>
    {phone && charts ? <section className="panel">{gridCard}{gridReadings}</section> : (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="nums-h">
        <h3 className="card-title" id="nums-h">{tr('Các chỉ số', 'Your numbers')} <span className="card-sub">{tr('số ở giữa là Đường đời', 'the centre is the Life path')}</span></h3>
        <NumberDrum r={n} selected={sel} onSelect={pick} />
        <p className="chart-cap">{tr('Bấm vào một con số để xem chi tiết', 'Press a number for details')}</p>
        </section>
        {!phone && gridCard}
        <ExpertOptions current={`${tr('Đường đời', 'Life path')} ${opts.numLifePath === 'sum-all' ? tr('cộng tất cả chữ số', 'all digits summed') : tr('rút gọn từng phần', 'parts reduced first')} · ${tr('chữ Y', 'letter Y')} ${Y_LABEL[opts.numY]}`}>
          <label>{tr('Đường đời', 'Life path')}{' '}<select value={opts.numLifePath} onChange={(e) => onOpts({ ...opts, numLifePath: e.target.value as ChartOptions['numLifePath'] })} style={{ width: 'auto', minHeight: 34 }}><option value="sum-all">{tr('Cộng tất cả chữ số', 'Sum all the digits')}</option><option value="reduce-parts">{tr('Rút gọn ngày, tháng, năm rồi cộng', 'Reduce day, month and year, then add')}</option></select></label>
          <label>{tr('Chữ Y', 'Letter Y')}{' '}<select value={opts.numY} onChange={(e) => onOpts({ ...opts, numY: e.target.value as ChartOptions['numY'] })} style={{ width: 'auto', minHeight: 34 }}><option value="vowel">{tr('Luôn là nguyên âm (như tiếng Việt)', 'Always a vowel (as in Vietnamese)')}</option><option value="auto">{tr('Tự động (theo cách phương Tây)', 'Automatic (the Western way)')}</option><option value="consonant">{tr('Luôn là phụ âm', 'Always a consonant')}</option></select></label>
          <p className="hint">{tr('Hai cách tính Đường đời có thể cho ra số Master khác nhau. Mặc định theo cách phổ biến ở Việt Nam.', 'The two Life path methods can give different master numbers. The default is the common Vietnamese way.')}</p>
        </ExpertOptions>
        <GuideBox id="numerology" {...GUIDES.numerology} />
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label={tr('Chọn chỉ số', 'Choose a number')}>
          <ul className="theme-list" ref={barRef}>
            {NUM_ORDER.map((k) => { const x = (n as unknown as Record<string, { display: string }>)[k]!; return <li key={k}><button type="button" aria-pressed={k === sel} onClick={() => pick(k, false)}>{label[k]!.replace(/^Số /, '')} {x.display}</button></li>; })}
          </ul>
        </nav>
      )}
      <section className="panel">
        <header className="panel-head">
          <h2>{label[sel]} {num.display}</h2>
          <p className="lead">{sumText(num.steps)}</p>
        </header>
        <Readings items={items.length ? items : result.readings.filter((r) => r.context.startsWith(label[sel]!))} />
        <h3 className="section-title">{tr('Đỉnh cao và thử thách', 'Pinnacles and challenges')}</h3>
        <section className="card">
        <p className="card-lead">{tr(`Bốn giai đoạn của đời người. Hàng tô đậm là bạn trong năm ${opts.year} (${n.age} tuổi).`, `The four stages of life. The marked row is you in ${opts.year} (age ${n.age}).`)}</p>
        <table className="data pin-table">
          <thead><tr><th>{tr('Giai đoạn', 'Stage')}</th><th className="num">{tr('Đỉnh cao', 'Pinnacle')}</th><th className="num">{tr('Thử thách', 'Challenge')}</th></tr></thead>
          <tbody>{n.pinnacles.map((p, i) => {
            const c = n.challenges[i]!, on = n.age >= p.from && (p.to === null || n.age <= p.to);
            return <tr key={i} className={on ? 'now' : ''} aria-current={on ? 'step' : undefined}><td><b>{i + 1}</b><span className="cell-note">{p.to === null ? tr(`từ ${p.from} tuổi`, `from age ${p.from}`) : tr(`${p.from}–${p.to} tuổi`, `age ${p.from}–${p.to}`)}</span></td><td className="num" title={sumText(p.steps)}><b>{p.display}</b><span className="cell-note">{result.plain.pinnacles[i]?.name.replace(/^(giai đoạn|an? stage of) /, '')}</span></td><td className="num" title={sumText(c.steps)}><b>{c.value}</b><span className="cell-note">{result.plain.challenges[i]?.name}</span></td></tr>;
          })}</tbody>
        </table>
        <Meanings title={tr('Từng giai đoạn nói về điều gì?', 'What is each stage about?')} items={[[tr('Đỉnh cao', 'Pinnacle'), tr('Chủ đề nổi bật của giai đoạn.', 'The main theme of the stage.')], [tr('Thử thách', 'Challenge'), tr('Điều cần rèn trong giai đoạn đó.', 'What to work on in that stage.')], ...n.pinnacles.map((p, i): [string, string] => [`${tr('Giai đoạn', 'Stage')} ${i + 1}: ${p.display} · ${n.challenges[i]!.value}`, [result.plain.pinnacles[i]?.text, result.plain.challenges[i]?.text].filter(Boolean).join(' ')]), ...(n.personalMonth && result.plain.month?.text ? [[`${tr('Tháng này: tháng cá nhân', 'This month: personal month')} ${n.personalMonth.value}`, result.plain.month.text] as [string, string]] : [])]} />
        </section>
        <Readings items={result.readings.filter((r) => r.system === 'numerology' && (r.context.startsWith('Đỉnh cao') || r.context.startsWith('Thử thách')))} lead={false} />
        <h3 className="section-title">{tr('Từ họ tên của bạn', 'From your name')}</h3>
        <section className="card">
        <dl className="facts">
          <dt>{tr('Số còn thiếu trong tên', 'Numbers missing from the name')}</dt><dd>{n.karmicLessons.length ? n.karmicLessons.join(', ') : tr('không thiếu số nào', 'none missing')}</dd>
          <dt>{tr('Số đam mê ẩn', 'Hidden passion')}</dt><dd>{n.hiddenPassion.join(', ')}</dd>
          <dt>{tr('Số cân bằng', 'Balance number')}</dt><dd title={sumText(n.balance.steps)}>{n.balance.value}</dd>
          <dt>{tr('Cầu nối Đường đời – Sứ mệnh', 'Bridge Life path – Expression')}</dt><dd>{n.bridges.lifeExpression} · {bridgeText(n.bridges.lifeExpression)}</dd>
          <dt>{tr('Cầu nối Linh hồn – Nhân cách', 'Bridge Soul urge – Personality')}</dt><dd>{n.bridges.soulPersonality} · {bridgeText(n.bridges.soulPersonality)}</dd>
          {!n.karmicDebts.length && <><dt>{tr('Số nợ nghiệp', 'Karmic debt numbers')}</dt><dd>{tr('không có', 'none')}</dd></>}
        </dl>
        <Meanings title={tr('Các số này nghĩa là gì?', 'What do these numbers mean?')} items={[
          [tr('Số còn thiếu', 'Missing numbers'), tr('Chữ số không có trong tên: điều bạn học dần.', 'Digits not found in the name: things you learn over time.')],
          [tr('Đam mê ẩn', 'Hidden passion'), tr('Chữ số xuất hiện nhiều nhất trong tên: năng lực dồi dào.', 'The digit that appears most in the name: a plentiful strength.')],
          [tr('Số cân bằng', 'Balance number'), tr('Gợi ý cách lấy lại thăng bằng khi gặp khó.', 'A hint at how you find your footing in hard times.')],
          [tr('Số nợ nghiệp', 'Karmic debt'), tr('Các số 13, 14, 16, 19 trong các chỉ số chính: bài học cần rèn thêm, không phải điều xấu.', '13, 14, 16 or 19 among the main numbers: a lesson to practise, not something bad.')],
          [tr('Số cầu nối', 'Bridge number'), tr('Khoảng cách giữa hai chỉ số: số càng nhỏ, hai mặt ấy càng dễ hoà hợp; số lớn gợi ý cần chủ động dung hoà hai mặt ấy.', 'The distance between two numbers: the smaller it is, the more easily the two sides agree; a large one asks you to reconcile them on purpose.')]]} />
        </section>
        <Readings items={result.readings.filter((r) => r.system === 'numerology' && (r.context.startsWith('Tên thiếu số') || r.context.startsWith('Số đam mê ẩn') || r.context.startsWith('Số cân bằng')))} lead={false} />
        {n.karmicDebts.length > 0 && <><h3 className="section-title">{tr('Số nợ nghiệp', 'Karmic debt numbers')}</h3><Readings items={result.readings.filter((r) => r.system === 'numerology' && r.context.startsWith('Số nợ nghiệp'))} /></>}
        {!phone && <>
        <h3 className="section-title" ref={gridRef}>{GRID_LABEL[grid]}{cell ? ` · ${tr('ô', 'cell')} ${cell}` : ''}</h3>
        {gridReadings}
        </>}
        <HowBox lines={LANG === 'en' ? [`Normalised name: ${n.normalizedName} (accents removed, đ → d).`, `Life path: ${n.options.lifePath === 'sum-all' ? 'all digits summed' : 'day, month and year reduced, then added'}.`, `Letter Y: ${n.options.y === 'auto' ? 'a vowel when the name part has no other vowel (LÝ), otherwise a consonant (NGUYỄN)' : n.options.y === 'vowel' ? 'always a vowel, as in Vietnamese (DUY, NGUYỄN, THÙY)' : 'always a consonant'}. Master numbers 11/22/33 kept in the final sum: ${n.options.keepMasters ? 'yes' : 'no'}.`, 'Name numbers: each part of the name is reduced to one digit before the parts are added.', 'Karmic debt: 13, 14, 16, 19, written as 19/1.', 'Name chart: each letter goes in the cell of its value (A=1 … I=9, J=1 …); the combined chart is birth date + name.', 'Pinnacles: month, day and birth year each reduced to one digit; pinnacle 1 = month + day, 2 = day + year, 3 = 1 + 2, 4 = month + year. Pinnacle 1 ends at 36 minus the (one-digit) life path, each later one lasts 9 years. Challenges: the same pairs, subtracted.', 'Balance: the sum of the initials of the full name. Hidden passion: the digit that appears most in the name. The personal year turns on 1 January; personal month = personal year + month.'] : [`Tên đã chuẩn hoá: ${n.normalizedName} (bỏ dấu, đ → d).`, `Đường đời: ${n.options.lifePath === 'sum-all' ? 'cộng tất cả chữ số' : 'rút gọn ngày, tháng, năm rồi cộng'}.`, `Chữ Y: ${n.options.y === 'auto' ? 'nguyên âm khi phần tên không có nguyên âm nào khác (LÝ), ngược lại là phụ âm (NGUYỄN)' : n.options.y === 'vowel' ? 'luôn là nguyên âm, như trong tiếng Việt (DUY, NGUYỄN, THÙY)' : 'luôn là phụ âm'}. Giữ số Master 11/22/33 ở tổng cuối: ${n.options.keepMasters ? 'có' : 'không'}.`, 'Số từ tên: mỗi phần của tên rút về một chữ số rồi mới cộng các phần.', 'Số nợ nghiệp: 13, 14, 16, 19, ghi dạng 19/1.', 'Biểu đồ tên: mỗi chữ cái của tên đặt vào ô của giá trị nó (A=1 … I=9, J=1 …); biểu đồ tổng hợp = ngày sinh + tên.', 'Đỉnh cao: tháng, ngày, năm sinh mỗi phần rút về một chữ số; đỉnh 1 = tháng + ngày, đỉnh 2 = ngày + năm, đỉnh 3 = đỉnh 1 + đỉnh 2, đỉnh 4 = tháng + năm. Đỉnh 1 kết thúc ở tuổi 36 trừ Đường đời (một chữ số), mỗi đỉnh sau dài 9 năm. Thử thách: cùng các cặp nhưng lấy hiệu.', 'Số cân bằng: tổng các chữ cái đầu của họ tên. Đam mê ẩn: chữ số xuất hiện nhiều nhất trong tên. Năm cá nhân đổi vào 1/1; tháng cá nhân = năm cá nhân + tháng.']} />
      </section>
      </div>
    </div>
    )}
    </div>
    </>
  );
}

/** A bridge number (0–8) in words. */
const bridgeText = (n: number) => (n <= 2 ? tr('gần nhau, dễ hoà hợp', 'close, easy to join') : n <= 5 ? tr('khác nhau vừa phải', 'somewhat different') : tr('khác nhau nhiều, cần chủ động dung hoà', 'very different, to be joined on purpose'));
const NUM_ORDER = ['lifePath', 'expression', 'soulUrge', 'personality', 'attitude', 'birthday', 'maturity', 'personalYear'] as const;
const GRID_LABEL = { birth: tr('Biểu đồ ngày sinh', 'Birth chart'), name: tr('Biểu đồ tên', 'Name chart'), combined: tr('Biểu đồ tổng hợp', 'Combined chart') };
const GRID_SHORT = { birth: tr('Ngày sinh', 'Birth'), name: tr('Tên', 'Name'), combined: tr('Tổng hợp', 'Combined') };
const GRID_SOURCE = { birth: tr('ngày sinh', 'birth date'), name: tr('tên', 'name'), combined: tr('ngày sinh hoặc tên', 'birth date or name') };
const Y_LABEL = { vowel: tr('luôn là nguyên âm', 'always a vowel'), auto: tr('tự động', 'automatic'), consonant: tr('luôn là phụ âm', 'always a consonant') };

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
type Matrix = ComputeResult['matrix'];
/** The seven chakras: press a row to read what the chakra stands for and what its three numbers say. */
function ChakraTable({ m, energy }: { m: Matrix; energy: Plain[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const rows = [...m.health.rows, { chakra: '', ...m.health.total }];
  return (
    <>
      <p className="card-lead">{tr('Bấm vào một hàng để đọc. Mỗi số là tên một năng lượng, không phải điểm cao hay thấp.', 'Press a row to read it. Each number names an energy; it is not a high or low score.')}</p>
      <table className="data chakra-table"><thead><tr><th scope="col">{tr('Luân xa', 'Chakra')}</th><th scope="col" className="num">{tr('Thể chất', 'Physical')}</th><th scope="col" className="num">{tr('Năng lượng', 'Energy')}</th><th scope="col" className="num">{tr('Cảm xúc', 'Emotional')}</th></tr></thead><tbody>
        {rows.map((x, i) => {
          const on = open === i, c = CHAKRA_ABOUT[i]!, last = i === 7;
          return [
            <tr key={i} className={`pick${on ? ' on' : ''}`} onClick={() => setOpen(on ? null : i)}>
              <th scope="row" style={{ '--ch': CHAKRA[i] ?? 'var(--line-strong)' } as CSSProperties}><button type="button" aria-expanded={on}>{last ? c.name : `${i + 1}. ${c.name}`}{!last && <span className="cell-note">{x.chakra}</span>}</button></th>
              {[x.physics, x.energy, x.emotions].map((v, j) => <td key={j} className="num">{last ? <b>{v}</b> : v}</td>)}
            </tr>,
            on && (
              <tr key={`${i}-about`} className="chakra-about"><td colSpan={4}>
                <p>{c.about}{c.word && <span className="cell-note">{x.chakra}: {tr('tiếng Phạn, nghĩa là', 'Sanskrit for')} “{c.word}”.</span>}</p>
                {!last && <>
                  <div className="ch-sum" aria-hidden="true"><span><b>{x.physics}</b>{tr('Thể chất', 'Physical')}</span><i>+</i><span><b>{x.energy}</b>{tr('Năng lượng', 'Energy')}</span><i>=</i>{x.physics + x.energy > 22 && <><i>{x.physics + x.energy}</i><i className="br" /><i>{String(x.physics + x.energy).split('').join(' + ')} =</i></>}<span><b>{x.emotions}</b>{tr('Cảm xúc', 'Emotional')}</span></div>
                  {x.physics + x.energy > 22 && <p className="cell-note ch-rule">{tr('Tổng lớn hơn 22 thì cộng các chữ số lại.', 'A sum above 22 has its digits added.')}</p>}
                  <p className="visually-hidden">{tr('Thể chất', 'Physical')} {x.physics} {tr('cộng', 'plus')} {tr('Năng lượng', 'Energy')} {x.energy} {tr('bằng', 'is')} {x.physics + x.energy}{x.physics + x.energy > 22 ? `, ${tr('rút gọn thành', 'reduced to')} ${x.emotions}` : ''}: {tr('số Cảm xúc', 'the Emotional number')}.</p>
                </>}
                <dl className="glossary">{([[tr('Thể chất', 'Physical'), x.physics], [tr('Năng lượng', 'Energy'), x.energy], [tr('Cảm xúc', 'Emotional'), x.emotions]] as const).map(([k, v]) =>
                  <div key={k}><dt>{k} {v} · {energy[v - 1]?.name}</dt><dd>{energy[v - 1]?.text}</dd></div>)}</dl>
              </td></tr>
            ),
          ];
        })}
      </tbody></table>
    </>
  );
}
/** Points of the matrix: what each stands for, its number with the energy's name, and how it was added up. */
function PointTable({ rows, energy, note }: { rows: [string, string, number[], string][]; energy: Plain[]; note?: string }) {
  return (
    <>
    <table className="data points"><thead><tr><th scope="col">{tr('Điểm và cách cộng', 'Point and its sum')}</th><th scope="col">{tr('Năng lượng', 'Energy')}</th></tr></thead><tbody>
      {rows.map(([k, , vs, steps]) => <tr key={k}><th scope="row" className="point">{k}<span className="cell-note">{sumText(steps)}</span></th><td>{vs.map((v, i) => <div key={i}><b>{v}</b> <span className="cell-note inline">{energy[v - 1]?.name}</span></div>)}</td></tr>)}
    </tbody></table>
    <Meanings title={tr('Đọc bảng này thế nào?', 'How do I read this table?')} items={[...rows.map(([k, about]): [string, string] => [k, cap(about)]), ...(note ? [[tr('Cách cộng', 'Sum'), note] as [string, string]] : [])]} />
    </>
  );
}
const P = MATRIX_POINT_ABOUT;
function MatrixTab({ result, year }: { result: ComputeResult; year: number }) {
  const m = result.matrix, energy = result.plain.energy;
  // the stage of the age cycle the person is in during the year shown
  const stage = matrixStage(m, year, result.moment.civil.y);
  const nowAge = stage?.age ?? -1, nowEnergy = stage?.value ?? 0;
  const [ages, setAges] = useState(true);
  // One zone or line is always chosen (Chân dung first): it lights up on the chart and only its readings show.
  const [zone, setZone] = useState<string>(MATRIX_ZONES[0]!.id);
  const { phone, readRef, barRef, reveal } = usePinnedStrip(zone);
  const pickZone = (z: string | null, fromChart = true) => { if (z) { setZone(z); reveal(fromChart); } };
  const shown = MATRIX_ZONES.filter((z) => z.id === zone);
  const tail = m.karmicTail;
  // phones: the readings about the person come before this table
  const chakraCard = (
        <section className="card" aria-labelledby="chakra-h">
        <h3 className="card-title" id="chakra-h">{tr('Bảng năng lượng 7 luân xa', 'The seven chakras')} <span className="card-sub">{tr('cùng màu với các điểm trên hình', 'same colours as the points above')}</span></h3>
        <ChakraTable m={m} energy={energy} />
        <p className="hint" style={{ marginTop: 8 }}>{tr('Bảng chỉ để bạn suy ngẫm, không nói về sức khoẻ: việc đó chưa có bằng chứng khoa học.', 'This table is only for reflection, not about health: there is no scientific proof for that.')}</p>
        <Meanings title={tr('Luân xa và bảng này từ đâu mà có?', 'Where do chakras and this table come from?')} items={[...CHAKRA_ORIGIN,
          [tr('Cột thể chất', 'Physical column'), `${cap(CHAKRA_COLS.physics)}. ${tr('Lấy từ trục ngang (A rồi C).', 'Taken from the horizontal axis (A, then C).')}`],
          [tr('Cột năng lượng', 'Energy column'), `${cap(CHAKRA_COLS.energy)}. ${tr('Lấy từ trục dọc (B rồi D).', 'Taken from the vertical axis (B, then D).')}`],
          [tr('Cột cảm xúc', 'Emotional column'), `${cap(CHAKRA_COLS.emotions)}.`],
          [tr('Về sức khoẻ', 'About health'), tr('Phương pháp gốc dùng bảng này để nói về sức khoẻ. NurtuRealm không làm vậy, vì chưa có bằng chứng khoa học.', 'The original method uses this table to talk about health. NurtuRealm does not, because there is no scientific proof.')]]} />
        </section>
  );
  const row = (k: string, about: string, p: { value: number; steps: string }): [string, string, number[], string] => [k, about, [p.value], p.steps];
  return (
    <div className="split">
      <div className="chart-col">
        <section className="card" aria-labelledby="matrix-h">
        <h3 className="card-title" id="matrix-h">{tr('Ma trận', 'Matrix')} <span className="card-sub">{tr('các con số từ ngày sinh', 'the numbers of your birth date')}</span></h3>
        <MatrixStar r={m} showAges={ages} zone={zone} onZone={pickZone} />
        <p className="chart-cap">{tr('Bấm vào một vùng hoặc một đường để xem chi tiết', 'Press a zone or a line for details')}</p>
        <p className="legend star-key"><span>♥ {tr('đường tình duyên', 'love line')}</span><span>$ {tr('đường tài chính', 'money line')}</span></p>
        <div className="chart-tools card-tools"><label className="switch"><input type="checkbox" checked={ages} onChange={(e) => setAges(e.target.checked)} />{tr('Hiện chu kỳ tuổi quanh hình', 'Show the age cycle around the figure')}</label></div>
        </section>
        {!phone && chakraCard}
        <GuideBox id="matrix" {...GUIDES.matrix} />
        <details className="guide">
          <summary>{tr('22 năng lượng nghĩa là gì?', 'What do the 22 energies mean?')}</summary>
          <dl className="glossary">{energy.map((e, i) => <div key={i}><dt>{i + 1} · {e.name}</dt><dd>{e.text}</dd></div>)}</dl>
        </details>
      </div>
      <div className="synth-read" ref={readRef}>
      {phone && (
        <nav className="theme-sticky" aria-label={tr('Chọn vùng', 'Choose a zone')}>
          <ul className="theme-list" ref={barRef}>
            {MATRIX_ZONES.map((z) => <li key={z.id}><button type="button" aria-pressed={zone === z.id} onClick={() => pickZone(z.id, false)}>{zoneText(z).title}</button></li>)}
          </ul>
        </nav>
      )}
      <section className="panel">
        {shown.map((z) => (
          <section key={z.id} className="mx-zone-read" aria-labelledby={`mz-${z.id}`}>
            <header className="panel-head">
              <h2 id={`mz-${z.id}`}>{zoneText(z).title}</h2>
              <p className="lead">{zoneText(z).about}</p>
            </header>
            <Readings items={result.matrixZones[z.id] ?? []} />
            {/* the three purposes are drawn from the portrait points, so they read with the portrait */}
            {z.id === MATRIX_ZONES[0]!.id && <><h3 className="section-title">{tr('Mục đích', 'Purposes')}</h3><Readings items={result.readings.filter((r) => r.system === 'matrix' && r.requestedKey.endsWith('.purpose'))} /></>}
            {z.id === 'duoi-nghiep' && (() => {
              const t = m.karmicTail.map((x) => x.value) as [number, number, number], mine = karmicLessonsFor(t).map((x) => { const en = lessonText(x.lesson); return en ? { ...x, lesson: en.title, name: en.names[x.tail] ?? x.name, vi: x.lesson } : { ...x, vi: x.lesson }; }), kt = tailText(karmicTailOf(t));
              const isMine = (l: { title: string }) => mine.some((x) => x.vi === l.title);
              const lesson = (l: (typeof KARMIC_LESSONS)[number]) => (
                    <div key={l.title} className={`karmic-lesson${mine.some((x) => x.vi === l.title) ? ' on' : ''}`}>
                      <h4>{lessonText(l.title)?.title ?? l.title}</h4>
                      <p>{lessonText(l.title)?.text ?? l.text}</p>
                      <p className="karmic-tails">{l.tails.map(([tt, name]) => <span key={tt} className={mine.some((x) => x.tail === tt) ? 'on' : ''}>{tt} {lessonText(l.title)?.names[tt] ?? name}</span>)}</p>
                    </div>
              );
              return (
                <>
                {kt && (
                  <section className="card karmic" aria-labelledby="ktail-h">
                    <h3 className="card-title" id="ktail-h">{tr('Đuôi nghiệp', 'Karmic tail')} {t.join('-')}: {kt.name}</h3>
                    <dl className="ktail">
                      <dt>{tr('Câu hỏi để tự xem lại', 'A question to ask yourself')}</dt><dd>{kt.ask}</dd>
                      <dt>{tr('Điều nên tập', 'Something to practise')}</dt><dd>{kt.lesson}</dd>
                    </dl>
                  </section>
                )}
                <section className="card karmic" aria-labelledby="karmic-h">
                  <h3 className="card-title" id="karmic-h">{tr('Vì sao linh hồn bạn chọn cuộc sống này?', 'Why did your soul choose this life?')} <span className="card-sub">{tr('bốn bài học linh hồn', 'four soul lessons')}</span></h3>
                  <p className="card-lead">{tr('Đuôi nghiệp của bạn (ghi từ số đáy D vào trong):', 'Your karmic tail (written from the bottom number D inwards):')} <b>{t.join('-')}</b>{mine.length ? <> · {tr('thuộc nhóm', 'in the group')} {mine.map((x) => <b key={x.lesson}>{x.lesson} ({x.name})</b>).reduce<ReactNode[]>((acc, el, i) => (i ? [...acc, ', ', el] : [el]), [])}</> : tr(' · không nằm trong các đuôi nghiệp tiêu biểu dưới đây', ' · not one of the typical tails below')}.</p>
                  {/* the note sits above the lessons so each lesson, and the card, ends on its tails */}
                  <p className="laso-note"><DrumMark detail="small" className="laso-note-mark" /><span><b>{tr('NurtuRealm nhắn:', 'A note from NurtuRealm:')}</b> {tr('“Phương pháp gốc kể Đuôi nghiệp như chuyện tiền kiếp. Không ai kiểm chứng được điều đó, nên chúng tôi viết lại thành câu hỏi để bạn chiêm nghiệm. Nếu không đúng với bạn, hãy bỏ qua.”', '“The original method tells the karmic tail as a past-life story. Nobody can check that, so we rewrote it as questions to think about. If one does not fit you, leave it.”')}</span></p>
                  {KARMIC_LESSONS.filter(isMine).map(lesson)}
                  <Fold title={mine.length ? tr('Các bài học còn lại', 'The other lessons') : tr('Bốn bài học là gì?', 'What are the four lessons?')}>{KARMIC_LESSONS.filter((l) => !isMine(l)).map(lesson)}</Fold>
                </section>
                </>
              );
            })()}
          </section>
        ))}
        <h3 className="section-title">{tr('Năm đang xem', 'The year shown')}</h3>
        {stage ? <Readings items={result.readings.filter((r) => r.system === 'matrix' && r.requestedKey.endsWith('.year'))} />
          : <p className="hint">{tr('Chu kỳ của phương pháp này dừng ở 79 tuổi, nên không có luận giải cho năm đang xem.', 'This method’s age cycle stops at 79, so it has no reading for the year shown.')}</p>}
        {phone && chakraCard}
        <DetailTables what={tr('các điểm, đường tình cảm và tài chính, chu kỳ tuổi', 'points, love and money lines, age cycle')}>
        <section className="card"><h3 className="card-title">{tr('Các điểm trên ma trận', 'Points of the matrix')}</h3>
        <PointTable energy={energy} rows={[row(tr('A · ngày', 'A · day'), P.A, m.A), row(tr('B · tháng', 'B · month'), P.B, m.B), row(tr('C · năm', 'C · year'), P.C, m.C), row(tr('D · đáy', 'D · bottom'), P.D, m.D), row(tr('E · trung tâm', 'E · centre'), P.E, m.E),
          [tr('Đuôi nghiệp', 'Karmic tail'), P.tail, tail.map((x) => x.value), `${tail[1].steps}; ${tail[2].steps}`],
          row(tr('Mục đích cá nhân', 'Personal purpose'), P.personal, m.purposes.personal), row(tr('Mục đích xã hội', 'Social purpose'), P.social, m.purposes.social), row(tr('Mục đích tinh thần', 'Spiritual purpose'), P.spiritual, m.purposes.spiritual)]} note={tr('Dòng nhỏ dưới tên điểm cho thấy số ấy từ đâu ra; tổng lớn hơn 22 thì cộng tiếp các chữ số. “Trời” là B + D, “đất” là A + C; “nam” là F + H, “nữ” là G + I (bốn góc của hình vuông chéo).', 'The small line under each point shows where its number comes from; a sum above 22 has its digits added again. “Sky” is B + D, “earth” is A + C; “male” is F + H, “female” is G + I (the corners of the tilted square).')} />
        </section>
        <section className="card"><h3 className="card-title">{tr('Đường tình cảm và đường tài chính', 'Love line and money line')}</h3>
        <PointTable energy={energy} rows={[row(tr('Tình cảm · quá khứ', 'Love · past'), P.lovePast, m.love.past), row(tr('Tình cảm · hiện tại', 'Love · present'), P.loveNow, m.love.present), row(tr('Tình cảm · tương lai', 'Love · future'), P.loveFuture, m.love.future),
          row(tr('Tài chính · gốc', 'Money · root'), P.moneyBase, m.money.base), row(tr('Tài chính · kênh', 'Money · channel'), P.moneyChannel, m.money.channel), row(tr('Tài chính · dòng chảy', 'Money · flow'), P.moneyFlow, m.money.flow), row(tr('Tài chính · điểm nghẽn', 'Money · block'), P.moneyBlock, m.money.block), row(tr('Tài chính · phát triển', 'Money · growth'), P.moneyGrowth, m.money.growth)]} /></section>
        <section className="card"><h3 className="card-title">{tr('Chu kỳ tuổi', 'Age cycle')}</h3>
        {nowAge >= 0 && <p className="card-lead">{tr(`Ô tô đậm là bạn trong năm ${year}:`, `The marked cell is you in ${year}:`)} <b>{nowEnergy} · {energy[nowEnergy - 1]?.name}</b></p>}
        <table className="data age-cycle"><thead><tr><th scope="col">{tr('Tuổi', 'Age')}</th>{['+0', '+1¼', '+2½', '+3¾', '+5', '+6¼', '+7½', '+8¾'].map((h) => <th key={h} scope="col" className="num">{h}</th>)}</tr></thead><tbody>
          {Array.from({ length: 8 }, (_, i) => <tr key={i}><th scope="row" style={{ fontSize: 14 }}>{i * 10}</th>{m.ageCycle.slice(i * 8, i * 8 + 8).map((a) => <td key={a.age} className={`num${a.age === nowAge ? ' now' : ''}`} aria-current={a.age === nowAge ? 'step' : undefined}>{a.major ? <b>{a.value}</b> : a.value}</td>)}</tr>)}
        </tbody></table>
        <Fold title={tr('Đọc bảng này thế nào?', 'How do I read this table?')}><p className="hint">{tr('Tìm số tuổi: lấy hàng chục ở cột đầu, cộng với số ở đầu cột. Ví dụ 25 tuổi là hàng 20, cột +5. Số trong ô là năng lượng nổi bật quanh tuổi đó.', 'To find an age, take the tens in the first column and add the number at the top. Age 25 is row 20, column +5. The number in the cell is the energy that stands out around that age.')}</p><p className="hint">{tr('Mỗi cạnh của hình bát giác là 10 năm, chia đôi ba lần. Số in đậm là điểm chính của mỗi cạnh.', 'Each side of the octagon is 10 years, halved three times. The bold number is the main point of each side.')}</p></Fold></section>
        </DetailTables>
        <HowBox lines={[tr('Đường tình cảm, tài chính, bảng luân xa và chu kỳ tuổi: công thức đối chiếu với 13 lá số của bandosao.me.', 'Love and money lines, chakra table and age cycle: formulas checked against 13 charts from bandosao.me.'), tr('Hàng Tổng của bảng luân xa: cộng riêng bảy số của từng cột. Vài trang khác lấy tổng cột Thể chất cộng tổng cột Năng lượng cho ô cuối, nên có thể ra số khác.', 'Total row of the chakra table: the seven numbers of each column added on their own. Some sites add the Physical and Energy totals for the last cell, so their number can differ.')]} />
      </section>
      </div>
    </div>
  );
}

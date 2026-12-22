import type { CSSProperties, ReactNode } from 'react';
import { LABELS } from '@laso/readings/vocab';
import { t, label, LANG } from '../services/i18n';
import type { Reading } from '@laso/readings';
import { SYSTEM_META } from '../services/systems';
import { readingMark, type ReadingMark } from '../services/readingMark';
import { Picto, hasPicto } from './Pictos';
import { TarotIcon } from './TarotIcon';
import { DrumMark } from '../charts/DrumMark';

// The practical sentence of a reading ("Điều nên tập: …", "Bài học là …") is lifted out as its takeaway.
const TAKEAWAY = /(?:Điều nên (?:tập|làm|nhớ)\s*:\s*|Bài học (?:xuyên suốt |lớn |thường )?là\s+|Try this\s*:\s*|The lesson is\s+(?:to\s+)?)([^.]*\.)/;
function splitDetail(detail: string) {
  const m = TAKEAWAY.exec(detail);
  if (!m) return { explain: detail, takeaway: null };
  const takeaway = m[1]!.charAt(0).toUpperCase() + m[1]!.slice(1);
  const explain = (detail.slice(0, m.index) + detail.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').trim();
  return { explain, takeaway };
}

// The technical label under the plain heading: the reading's title and its context, without repeating
// one inside the other ("Số Sứ mệnh 3" inside "Số Sứ mệnh 3: Người truyền cảm hứng" shows once; the more
// specific "Thất sát (hãm) tại cung Mệnh" replaces "Thất Sát tại cung Mệnh").
const words = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
const within = (a: Set<string>, b: Set<string>) => [...a].every((w) => b.has(w));
export function termLine(title: string, context: string) {
  if (!context || context === title) return title;
  const t = words(title), c = words(context);
  if (within(c, t)) return title;
  if (within(t, c)) return context;
  return `${title} · ${context}`;
}

// matrix energies: the Rider–Waite card itself behind the reading (1909, public domain; energy 22 = the Fool).
// All 22 are in one picture: a file per card would tell the server the energies, and so the birth day and month.
const markBig = (m: ReadingMark) => (m.kind === 'arrow' ? <ArrowGlyph {...m} /> : m.kind === 'tarot' ? <i style={{ backgroundPositionY: `${((m.energy - 1) / 21) * 100}%` }} /> : m.kind === 'icon' && hasPicto(m.mark) ? <Picto name={m.mark} /> : m.kind === 'num' || m.kind === 'glyph' ? m.mark : <DrumMark detail="medium" />);
const markSmall = (m: ReadingMark) => (m.kind === 'arrow' ? <ArrowGlyph {...m} /> : m.kind === 'tarot' ? <TarotIcon energy={m.energy} framed={false} /> : m.kind === 'icon' && hasPicto(m.badge) ? <Picto name={m.badge} /> : m.kind === 'num' || m.kind === 'glyph' ? m.badge : <DrumMark detail="small" />);

/** A Thần số học arrow drawn on the 3×3 chart as the app lays it out (3 6 9 / 2 5 8 / 1 4 7): the three cells it
 *  joins, the line through them pointing from the first number to the last; dashed when the arrow is empty. */
function ArrowGlyph({ digits, empty }: { digits: number[]; empty: boolean }) {
  const at = (d: number) => ({ x: 5 + Math.floor((d - 1) / 3) * 7, y: 19 - ((d - 1) % 3) * 7 });
  const a = at(digits[0]!), b = at(digits[2]!), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
  const tip = { x: b.x + ux * 2.6, y: b.y + uy * 2.6 }, head = (s: number) => `${tip.x - ux * 3.4 + s * uy * 2.4},${tip.y - uy * 3.4 - s * ux * 2.4}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => { const p = at(d), on = digits.includes(d); return <circle key={d} cx={p.x} cy={p.y} r={on ? 1.7 : 1} fill={on && !empty ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={on ? 1 : 0.7} opacity={on ? 1 : 0.45} />; })}
      <path d={`M${a.x - ux * 1.5} ${a.y - uy * 1.5}L${tip.x} ${tip.y}M${head(1)}L${tip.x} ${tip.y}L${head(-1)}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={empty ? '2 1.6' : undefined} />
    </svg>
  );
}

/** A small sprout: "something to grow". Drawn, one stroke weight. */
const Sprout = () => (
  <svg className="takeaway-icon" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 17V9M10 11c0-3.5-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5Zm0-2c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Reading list. The first reading is a full card: plain summary as the heading, the technical name under it, the
 *  advice, and the explanation on demand. The others are one-line rows: the whole summary stays readable, a tap
 *  opens the rest. `lead={false}` makes every item a row (lists that follow a table or a fact list). */
export function Readings({ items, showSystem = false, lead = true }: { items: Reading[]; showSystem?: boolean; lead?: boolean }) {
  if (!items.length) return <p className="hint">{t('Chưa có luận giải cho phần này.', 'No reading for this part yet.')}</p>;
  return (
    <ul className="readings">
      {items.map((r, i) => {
        const { explain, takeaway } = splitDetail(r.detail);
        const full = lead && i === 0;
        const mk = readingMark(r.requestedKey);
        const heading = <h3><span className="reading-badge" aria-hidden="true">{markSmall(mk)}</span><span>{r.summary}</span></h3>;
        // the reading's symbol, large and faint at the right of an open reading (the badge repeats it, small, by the heading)
        const mark = <span className="reading-mark" aria-hidden="true" style={{ '--n': 'mark' in mk ? mk.mark.replace(/\uFE0E/g, '').length : 1 } as CSSProperties}>{markBig(mk)}</span>;
        const rest = (
          <>
            <div className="ctx"><span className="ctx-term">{termLine(r.title, LANG === 'en' ? (r.contextEn ?? '') : r.context)}</span></div>
            {r.fallback ? <p className="pending">{t('Phần luận giải chi tiết đang được soạn.', 'The full reading is being written.')}</p> : (
              <>
                {takeaway && <p className="takeaway"><Sprout /><span><b>{t('Lời khuyên', 'Advice')}</b>{takeaway}</span></p>}
                {explain && (full ? (
                  <details className="reading-more">
                    <summary>{t('Giải thích', 'Explanation')}</summary>
                    <p>{explain}</p>
                  </details>
                ) : <p className="row-explain">{explain}</p>)}
              </>
            )}
            {showSystem && r.entry.labels.length > 0 && (
              <div className="reading-labels">{r.entry.labels.map((l) => <span className="label" key={l}>{label(l, LABELS[l])}</span>)}</div>
            )}
          </>
        );
        return (
          <li className={`reading mk-${mk.kind} ${full ? 'first' : 'reading-row'}`} key={`${r.requestedKey}-${i}`} style={{ '--sys': SYSTEM_META[r.system].color } as CSSProperties}>
            {full ? <>{heading}{mark}{rest}</>
              : <details><summary>{heading}</summary><div className="row-body">{mark}{rest}</div></details>}
          </li>
        );
      })}
    </ul>
  );
}

/** A folded note under the chart, table or list it explains. */
export function Fold({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return <details className="mean" open={open}><summary>{title}</summary>{children}</details>;
}

/** "… nghĩa là gì?": a folded list of short meanings. */
export function Meanings({ title, items }: { title: string; items: [string, string][] }) {
  return <Fold title={title}><dl className="glossary">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Fold>;
}

/** "Cách tính" box: the method lines behind a chart. */
export function HowBox({ lines, title = t('Cách tính', 'How it is calculated') }: { lines: string[]; title?: string }) {
  return (
    <details className="how">
      <summary>{title}</summary>
      <ul>{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </details>
  );
}

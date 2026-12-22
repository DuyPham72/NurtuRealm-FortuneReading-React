import { t, signName, bodyVi } from '../services/i18n';
import { ASPECT_ABOUT, HOUSES } from '../services/explain';
import { Fold, Meanings } from '../components/Readings';
import type { WesternResult } from '@laso/engines/western';
import { GLYPH, PLANET_SHORT, HARMONY, TENSION } from './Wheel';

export const ASPECT_GLYPH: Record<string, string> = { conjunction: '☌', opposition: '☍', trine: '△', square: '□', sextile: '⚹', quincunx: '⚻', semisextile: '⚺' };
export const ASPECT_VI: Record<string, string> = { conjunction: t('Hợp', 'Conjunction'), opposition: t('Đối', 'Opposition'), trine: t('Tam hợp', 'Trine'), square: t('Vuông', 'Square'), sextile: t('Lục hợp', 'Sextile'), quincunx: t('Bất toàn', 'Quincunx'), semisextile: t('Bán lục hợp', 'Semi-sextile') };

/** Aspectarian: a triangular grid, one cell per pair of points, the aspect glyph and its orb inside. */
export function AspectGrid({ chart }: { chart: WesternResult }) {
  const pts = [...chart.positions.filter((p) => !/Node|Lilith/.test(p.body)).map((p) => p.body), ...(chart.angles ? ['ASC', 'MC'] : [])];
  const name = (id: string) => PLANET_SHORT[id] ?? id;
  const find = (a: string, b: string) => chart.aspects.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  // without a birth time the Moon's angles hold for part of the day only
  const closest = chart.aspects.filter((a) => chart.angles || (a.a !== 'Moon' && a.b !== 'Moon')).filter((a) => pts.includes(a.a) && pts.includes(a.b)).sort((x, y) => x.orb - y.orb)[0];
  const kinds = Object.entries(ASPECT_GLYPH).filter(([k]) => chart.aspects.some((a) => a.type === k) || ['conjunction', 'opposition', 'trine', 'square', 'sextile'].includes(k));
  const move = (applying: boolean) => (applying ? t('áp sát', 'applying') : t('rời xa', 'separating'));
  return (
    <div className="asp-wrap">
      {closest && <p className="card-lead">{t('Góc rõ nhất của bạn:', 'Your clearest one:')} <b>{name(closest.a)} {ASPECT_VI[closest.type]!.toLowerCase()} {name(closest.b)}</b> ({move(closest.applying)}): {ASPECT_ABOUT[closest.type]}.</p>}
      <table className="asp-grid">
        <caption className="visually-hidden">{t('Bảng góc chiếu giữa các hành tinh và hai góc ASC, MC', 'Aspects between the planets and the ASC and MC angles')}</caption>
        <thead><tr><td />{pts.slice(0, -1).map((c) => <th key={c} scope="col" title={name(c)}>{GLYPH[c]}</th>)}</tr></thead>
        <tbody>
          {pts.slice(1).map((r, i) => (
            <tr key={r}>
              <th scope="row">{r !== 'ASC' && r !== 'MC' && <span className="asp-g">{GLYPH[r]}</span>}{name(r)}</th>
              {pts.slice(0, i + 1).map((c) => {
                const a = find(r, c);
                if (!a) return <td key={c} />;
                const cls = HARMONY.has(a.type) ? 'h' : TENSION.has(a.type) ? 't' : 'n';
                return (
                  <td key={c} className={cls} title={`${name(r)} ${ASPECT_VI[a.type]!.toLowerCase()} ${name(c)}, orb ${a.orb.toFixed(1)}°, ${move(a.applying)}`}>
                    <span className="asp-s">{ASPECT_GLYPH[a.type]}</span><span className="asp-o">{a.orb.toFixed(0)}°</span>
                    <span className="visually-hidden">{`${name(r)} ${ASPECT_VI[a.type]} ${name(c)}, ${move(a.applying)}`}</span>
                  </td>
                );
              })}
              {pts.slice(i + 1, -1).map((c) => <td key={c} className="empty" />)}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="asp-key">
        {kinds.map(([k, g]) => <li key={k}><b className={HARMONY.has(k) ? 'h' : TENSION.has(k) ? 't' : 'n'}>{g}</b> <span>{ASPECT_VI[k]}</span></li>)}
      </ul>
      <Meanings title={t('Đọc bảng này thế nào?', 'How do I read this table?')} items={[
        [t('Mỗi ô', 'Each cell'), t('Góc giữa hành tinh ở đầu hàng và hành tinh ở đầu cột; ô trống là không có góc đáng kể. Số nhỏ là độ lệch so với góc chính xác: càng nhỏ, góc càng rõ.', 'The angle between the planet at the start of the row and the one at the top of the column; an empty cell means no important angle. The small number is how far it is from the exact angle: the smaller, the clearer.')],
        ...kinds.map(([k, g]): [string, string] => [`${g} ${ASPECT_VI[k]}`, ASPECT_ABOUT[k]!]),
        [t('Áp sát, rời xa', 'Applying, separating'), t('Hai hành tinh đang tiến tới góc chính xác, hoặc đã đi qua. Người xem coi góc áp sát mạnh hơn một chút.', 'The two planets are moving towards the exact angle, or have passed it. Readers take an applying angle as slightly stronger.')],
      ]} />
    </div>
  );
}

const ELEMENT_VI: Record<string, string> = { fire: t('Lửa', 'Fire'), earth: t('Đất', 'Earth'), air: t('Khí', 'Air'), water: t('Nước', 'Water') };
const MODALITY_VI: Record<string, string> = { cardinal: t('Thống lĩnh', 'Cardinal'), fixed: t('Kiên định', 'Fixed'), mutable: t('Linh hoạt', 'Mutable') };
/** Counts of the ten planets by element and by modality; the largest of each is set in bold. */
export function Balance({ chart, unsure }: { chart: WesternResult; unsure: string[] }) {
  const row = (rec: Record<string, number>, vi: Record<string, string>) => {
    const max = Math.max(...Object.values(rec));
    return Object.entries(rec).map(([k, v]) => <span key={k} className={v === max ? 'top' : ''}>{vi[k]} <b>{v}</b></span>);
  };
  return (
    <div className="balance">
      <p><span className="balance-k">{t('Nguyên tố', 'Elements')}</span>{row(chart.distribution.element, ELEMENT_VI)}</p>
      <p><span className="balance-k">{t('Tính chất', 'Modalities')}</span>{row(chart.distribution.modality, MODALITY_VI)}</p>
      {unsure.length > 0 && <p className="hint">{t(`Không rõ giờ sinh nên số đếm lấy lúc 12:00. Trong ngày này có hành tinh chuyển cung: ${unsure.join(', ')}.`, `The birth time is unknown, so the counts are for 12:00. Changing sign during that day: ${unsure.join(', ')}.`)}</p>}
      <Fold title={t('Đọc bảng này thế nào?', 'How do I read this?')}>
      <p className="hint">{t('Nguyên tố là chất liệu của bạn. Lửa: nhiệt huyết, hành động. Đất: thực tế, bền bỉ. Khí: ý tưởng, trò chuyện. Nước: cảm xúc, thấu hiểu.', 'Elements are what you are made of. Fire: enthusiasm, action. Earth: practical, patient. Air: ideas, conversation. Water: feelings, understanding.')}</p>
      <p className="hint">{t('Tính chất là cách bạn vào việc. Thống lĩnh: thích khởi xướng. Kiên định: giữ vững đến cùng. Linh hoạt: dễ thích nghi.', 'Modalities are how you go about things. Cardinal: likes to start. Fixed: holds on to the end. Mutable: adapts easily.')}</p>
      <p className="hint">{t('Con số là số hành tinh thuộc nhóm đó, tổng là mười. Số 0 không có nghĩa bạn thiếu tính ấy, chỉ là bạn ít dùng nó một cách tự nhiên hơn.', 'Each number counts the planets in that group, ten in all. A 0 does not mean you lack that side, only that you use it less by habit.')}</p>
      </Fold>
    </div>
  );
}

/** Chart ruler (ruler of the Ascendant's sign) and the ruler of each house. */
export function HouseRulers({ chart }: { chart: WesternResult }) {
  const hr = chart.houseRulers;
  if (!hr) return <p className="hint">{t('Cần giờ sinh để tính các nhà và chủ tinh của chúng.', 'The houses and their rulers need the birth time.')}</p>;
  const ruler = (h: (typeof hr)[number]) => h.modern === h.traditional
    ? <>{bodyVi(h.traditional)}</>
    : <>{bodyVi(h.traditional)} <span className="hint">· {t('hiện đại', 'modern')}: {bodyVi(h.modern)}{h.modernIn ? ` (${t('nhà', 'house')} ${h.modernIn})` : ''}</span></>;
  const first = hr[0]!;
  const area = (n: number) => HOUSES[n - 1]!;
  // houses grouped by where their ruler stands; the fullest group first
  const to = new Map<number, number[]>();
  for (const h of hr) if (h.traditionalIn) to.set(h.traditionalIn, [...(to.get(h.traditionalIn) ?? []), h.house]);
  const flows = [...to].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
  const ex = hr.find((h) => h.traditionalIn && h.traditionalIn !== h.house);
  return (
    <>
      <p className="callout"><b>{t('Chủ tinh lá số', 'Chart ruler')}: {bodyVi(first.traditional)}</b>{first.modern !== first.traditional ? ` (${t('hiện đại', 'modern')}: ${bodyVi(first.modern)})` : ''}{t(', chủ của cung Mọc ', ', ruler of the Ascendant in ')}{signName(first.sign)}{t(', nằm ở nhà ', ', sits in house ')}{first.traditionalIn ? `${first.traditionalIn} (${area(first.traditionalIn)})` : '—'}. {t('Hành tinh này được coi như “người dẫn đường” của cả lá số.', 'This planet is seen as the “guide” of the whole chart.')}</p>
      <p className="card-lead">{t('Mỗi nhà là một mảng của cuộc sống và có một hành tinh làm chủ, gọi là chủ tinh. Chủ tinh nằm ở nhà nào thì hai mảng ấy được coi là gắn với nhau.', 'Each house is an area of life with a planet in charge, its ruler. The house where that ruler stands is seen as linked with it.')}</p>
      <ul className="rule-flow">{flows.map(([to, from]) => { const rest = from.filter((h) => h !== to).map((h) => `${area(h).split(',')[0]} (${h})`); return (
        <li key={to}><b>{t('Nhà', 'House')} {to}: {area(to)}</b><span>{rest.length ? `${t('Gắn với:', 'Linked with:')} ${rest.join(', ')}` : t('Chủ tinh nằm ngay trong nhà này.', 'Its ruler stands in this same house.')}</span></li>); })}</ul>
      <Fold title={t('Xem cả 12 nhà và chủ tinh', 'See all 12 houses and their rulers')}>
      <p className="hint">{t('Mỗi cung hoàng đạo có một hành tinh cai quản, gọi là chủ tinh. Chủ tinh của một nhà nằm ở đâu thì chuyện của nhà ấy thường gắn với nơi đó.', 'Every sign is looked after by one planet, its ruler. Where the ruler of a house stands is where the matters of that house tend to play out.')}
        {ex && <> {t(`Ví dụ nhà ${ex.house} (${area(ex.house)}) có chủ tinh ở nhà ${ex.traditionalIn}: hai mảng ${area(ex.house)} và ${area(ex.traditionalIn!)} dễ liên quan tới nhau.`, `For example, the ruler of your house ${ex.house} (${area(ex.house)}) is in house ${ex.traditionalIn}: this area is often linked with ${area(ex.traditionalIn!)}.`)}</>} {t('“Hiện đại” là cách gán ba hành tinh tìm ra sau này: Thiên Vương, Hải Vương, Diêm Vương.', '“Modern” is the newer list that uses the three planets found later: Uranus, Neptune and Pluto.')}</p>
      <table className="data">
        <thead><tr><th>{t('Nhà', 'House')}</th><th>{t('Cung trên đỉnh nhà', 'Sign on the cusp')}</th><th>{t('Chủ tinh', 'Ruler')}</th><th className="num">{t('Nằm ở nhà', 'In house')}</th></tr></thead>
        <tbody>{hr.map((h) => <tr key={h.house}><td><b>{h.house}</b> <span className="cell-note">{area(h.house)}</span></td><td>{signName(h.sign)}</td><td>{ruler(h)}</td><td className="num">{h.traditionalIn ?? '—'}</td></tr>)}</tbody>
      </table>
      </Fold>
    </>
  );
}

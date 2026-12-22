// Runs every engine off the main thread. Input is untrusted (the form or saved data): normalizeBirth validates it.
import { normalizeBirth, type BirthInput, type BirthMoment } from '@laso/engines/time';
import { numerology, type NumerologyResult, type NumerologyInput } from '@laso/engines/numerology';
import { destinyMatrix, type MatrixResult } from '@laso/engines/matrix';
import { bazi, yearMonthPillars, type BaziResult } from '@laso/engines/bazi';
import { westernChart, type WesternResult, type WesternOptions } from '@laso/engines/western';
import { tuvi, type TuviResult, type TuviOptions } from '@laso/engines/tuvi';
import { loadEn, read, synthesize, numerologyRequests, matrixRequests, matrixZoneRequests, MATRIX_ZONES, baziRequests, baziPillarRequests, baziLuckRequest, numerologyGridRequests, matrixYearRequests, westernRequests, westernMoreRequests, tuviRequests, type Reading, type ThemeSynthesis } from '@laso/readings';

export interface ComputeRequest {
  input: BirthInput;
  /** Hour branch (0 = Tý … 11 = Hợi) chosen for Tử Vi when the birth time is unknown. */
  tuviHour?: number;
  western?: WesternOptions;
  tuviOptions?: TuviOptions;
  numerologyOptions?: NumerologyInput['options'];
  forYear: number;
  /** Language of the reading texts. */
  lang?: 'vi' | 'en';
}
export interface Plain { name: string; text: string }
export interface ComputeResult {
  moment: BirthMoment;
  numerology: NumerologyResult | null;
  matrix: MatrixResult;
  bazi: BaziResult;
  western: WesternResult;
  tuvi: TuviResult | null;
  readings: Reading[];
  /** Destiny Matrix readings grouped by zone / line (id → readings, one per point). */
  matrixZones: Record<string, Reading[]>;
  /** The deeper Western readings (houses, aspects, Jupiter and Saturn, nodes, MC…), shown in its tab, not in the synthesis. */
  westernMore: Reading[];
  /** Bát Tự: the reading of each pillar's ten god (year, month, hour), shown with the chosen pillar. */
  baziPillars: Record<string, Reading[]>;
  /** Thần số học: arrows and repeated numbers of each chart (ngày sinh, tên, tổng hợp), shown under the chart chosen. */
  numerologyGrids: Record<'birth' | 'name' | 'combined', Reading[]> | null;
  /** Short names and one-liners for the numbers in the tables, taken from the same texts as the readings. */
  plain: {
    /** The 22 matrix energies; index 0 = energy 1. */
    energy: Plain[];
    /** Each ten-year luck period of Bát Tự. */
    luck: Plain[];
    pinnacles: Plain[]; challenges: Plain[]; month: Plain | null;
  };
  synthesis: ThemeSynthesis[];
  /** Birth time unknown: planets that change sign during that day → [sign at 00:00, sign at 23:59]. */
  signChange: Record<string, [number, number]>;
  /** Birth time unknown: the Bát Tự month (or year) pillar changes during that day. */
  monthPillarChange: boolean;
}
/** `id` repeats the request's: replies can come out of order while the English texts are loading. */
export type WorkerReply = { id: number } & ({ ok: true; result: ComputeResult } | { ok: false; error: string; loadFailed?: true });

/** "Đỉnh cao 3: giai đoạn biểu đạt" → name "giai đoạn biểu đạt", with the summary beside it. */
const plainOf = (rs: Reading[]): Plain[] => rs.map((r) => (r.fallback ? { name: '', text: '' } : { name: r.title.replace(/^[^:]*:\s*/, ''), text: r.summary }));

function compute(req: ComputeRequest): ComputeResult {
  const moment = normalizeBirth(req.input);
  const birth = moment.civil;
  // Only here is the moment known: a lunar date is converted, and the birthplace may be hours ahead of this device.
  if (Date.parse(moment.utc) - (moment.timeKnown ? 0 : 12 * 36e5) > Date.now()) throw new Error('date: after today');
  const L = req.lang ?? 'vi';
  const name = moment.input.name?.trim();
  const num = name ? numerology({ fullName: name, birth, forYear: req.forYear, ...(req.forYear === new Date().getFullYear() ? { forMonth: new Date().getMonth() + 1 } : {}), ...(req.numerologyOptions ? { options: req.numerologyOptions } : {}) }) : null;
  const mat = destinyMatrix({ birth });
  const bz = bazi(moment, { forYear: req.forYear });
  const we = westernChart(moment, req.western ?? {});
  let tv: TuviResult | null = null;
  if (moment.timeKnown) tv = tuvi(moment, { ...req.tuviOptions, forYear: req.forYear });
  else if (req.tuviHour !== undefined) {
    const withHour = normalizeBirth({ ...moment.input, time: { h: 2 * req.tuviHour, mi: 0 }, options: { ...moment.input.options, trueSolarTime: false } }); // the pick is already a double-hour
    tv = tuvi(withHour, { ...req.tuviOptions, forYear: req.forYear });
  }
  // Birth time unknown: the chart is drawn for noon, so keep only the Western readings that hold from 00:00 to 23:59.
  const ends = moment.timeKnown ? [] : [{ h: 0, mi: 0 }, { h: 23, mi: 59 }].map((time) => normalizeBirth({ ...moment.input, time }));
  const endCharts = ends.map((m) => westernChart(m, req.western ?? {}));
  const allDay = <T extends { key: string }>(of: (r: WesternResult) => T[]) => of(we).filter((r) => endCharts.every((c) => of(c).some((x) => x.key === r.key)));
  const signAt = (c: WesternResult, body: string) => c.positions.find((p) => p.body === body)!.sign;
  const signChange: ComputeResult['signChange'] = {};
  if (endCharts.length) for (const p of we.positions) {
    const [a, b] = endCharts.map((c) => signAt(c, p.body)) as [number, number];
    if (a !== b) signChange[p.body] = [a, b];
  }
  const months = ends.map((m) => JSON.stringify(yearMonthPillars(new Date(m.utc))));
  const monthPillarChange = months[0] !== months[1];
  const requests = [
    ...(num ? numerologyRequests(num) : []), ...matrixRequests(mat), ...baziRequests(bz), ...matrixYearRequests(mat, req.forYear, birth.y), ...allDay(westernRequests), ...(tv ? tuviRequests(tv) : []),
  ];
  const readings = read(requests, L);
  const matrixZones = Object.fromEntries(MATRIX_ZONES.map((z) => [z.id, read(matrixZoneRequests(mat, z), L)]));
  const westernMore = read(allDay(westernMoreRequests), L);
  const baziPillars = Object.fromEntries(Object.entries(baziPillarRequests(bz)).map(([k, v]) => [k, read(v, L)]));
  // The drum reads every reading the tabs show. Agreement counts systems, not readings, so a system with more readings
  // cannot agree with itself; label-less readings (generational planets, Lilith) say nothing to compare and stay out.
  // The same energy can be read under several themes (matrix zones): each theme keeps its own.
  const id = (r: Reading) => `${r.entry.key}|${r.themes}`;
  const seen = new Set(readings.map(id));
  const extra = [...westernMore, ...Object.values(baziPillars).flat(), ...Object.values(matrixZones).flat()]
    .filter((r) => r.entry.labels.length && !seen.has(id(r)) && seen.add(id(r)));
  const keyed = (system: Reading['system'], prefix: string, values: number[]) => plainOf(read(values.map((value) => ({ system, key: `${prefix}.${value}`, themes: [], context: '', vars: { value } })), L));
  const plain: ComputeResult['plain'] = {
    energy: keyed('matrix', 'matrix.energy', Array.from({ length: 22 }, (_, i) => i + 1)),
    luck: plainOf(read(bz.luck.periods.map((p) => baziLuckRequest(bz, p)), L)),
    pinnacles: num ? keyed('numerology', 'numerology.pinnacle', num.pinnacles.map((p) => p.value)) : [],
    challenges: num ? keyed('numerology', 'numerology.challenge', num.challenges.map((c) => c.value)) : [],
    month: num?.personalMonth ? keyed('numerology', 'numerology.personal_year', [num.personalMonth.value])[0]! : null,
  };
  return { plain, moment, numerology: num, matrix: mat, bazi: bz, western: we, tuvi: tv, readings, matrixZones, westernMore, baziPillars, numerologyGrids: num ? { birth: read(numerologyGridRequests(num, 'birth'), L), name: read(numerologyGridRequests(num, 'name'), L), combined: read(numerologyGridRequests(num, 'combined'), L) } : null, synthesis: synthesize([...readings, ...extra]), signChange, monthPillarChange };
}

self.onmessage = async (e: MessageEvent<{ id: number; req: ComputeRequest }>) => {
  const { id, req } = e.data;
  const reply = (r: WorkerReply) => self.postMessage(r);
  try {
    if (req.lang === 'en') await loadEn();
  } catch { reply({ id, ok: false, error: '', loadFailed: true }); return; }
  try {
    reply({ id, ok: true, result: compute(req) });
  } catch (err) {
    reply({ id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};

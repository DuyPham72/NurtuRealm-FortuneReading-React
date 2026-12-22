// Ma Trận Định Mệnh (method by Natalia Ladini, ~2006). Everything derives from day, month and
// year digit-sum by addition; any value > 22 is replaced by its digit sum until ≤ 22.
// Every point is checked against reference charts (golden tests); love/money lines, the health table and the
// age cycle follow bandosao.me (13 charts, fetched 2026-11-28 by tools/reference-charts/fetch-bandosao.mjs).

import type { MatrixInput, MatrixPoint, MatrixResult } from './schema.js';
export type { MatrixInput, MatrixPoint, MatrixResult };

const digitSum = (n: number) => String(n).split('').reduce((s, c) => s + +c, 0);
/** Reduce to 1–22 by repeated digit sums. */
export function reduce22(n: number): { value: number; chain: number[] } {
  const chain = [n];
  while (n > 22) chain.push((n = digitSum(n)));
  return { value: n, chain };
}
const pt = (label: string, n: number): MatrixPoint => {
  const r = reduce22(n);
  return { value: r.value, steps: `${label} = ${r.chain.join(' → ')}` };
};
const add = (...ps: [string, MatrixPoint][]) => pt(ps.map(([k, p]) => `${k}(${p.value})`).join(' + '), ps.reduce((s, [, p]) => s + p.value, 0));

export function destinyMatrix(raw: MatrixInput): MatrixResult {
  const { birth: b } = raw;
  const A = pt(`ngày ${b.d}`, b.d);
  const B = pt(`tháng ${b.m}`, b.m);
  const C = pt(`năm ${b.y}: ${String(b.y).split('').join('+')}`, digitSum(b.y));
  const D = add(['A', A], ['B', B], ['C', C]);
  const E = add(['A', A], ['B', B], ['C', C], ['D', D]);
  const F = add(['A', A], ['B', B]), G = add(['B', B], ['C', C]), H = add(['C', C], ['D', D]), I = add(['D', D], ['A', A]);
  const DE = add(['D', D], ['E', E]);
  const tail: [MatrixPoint, MatrixPoint, MatrixPoint] = [D, add(['D', D], ['D+E', DE]), DE];
  const sky = add(['B', B], ['D', D]), earth = add(['A', A], ['C', C]);
  const personal = add(['trời', sky], ['đất', earth]);
  const male = add(['F', F], ['H', H]), female = add(['G', G], ['I', I]);
  const social = add(['nam', male], ['nữ', female]);
  const spiritual = add(['cá nhân', personal], ['xã hội', social]);

  const AE = add(['A', A], ['E', E]), BE = add(['B', B], ['E', E]), CE = add(['C', C], ['E', E]);
  const arms = {
    a1: AE, a2: add(['A', A], ['A+E', AE]), a3: add(['A+E', AE], ['E', E]),
    b1: BE, b2: add(['B', B], ['B+E', BE]), b3: add(['B+E', BE], ['E', E]),
    c1: CE, c2: add(['C', C], ['C+E', CE]), d1: DE, d2: tail[1],
  };
  const n = add(['F', F], ['G', G], ['H', H], ['I', I]);
  const anc = (k: string, X: MatrixPoint) => { const x1 = add([k, X], ['n', n]); return [x1, add([k, X], [`${k}1`, x1])] as const; };
  const [F1, F2] = anc('F', F), [G1, G2] = anc('G', G), [H1, H2] = anc('H', H), [I1, I2] = anc('I', I);
  const EE = add(['E', E], ['E', E]);
  const nearCentre: [MatrixPoint, MatrixPoint] = [EE, add(['E+E', EE], ['E', E])];
  const heart = add(['C+E', CE], ['D+E', DE]);
  const love = { past: DE, present: add(['D+E', DE], ['tim', heart]), future: heart };
  const money = { base: C, channel: CE, flow: add(['C', C], ['C+E', CE]), block: heart, growth: add(['C+E', CE], ['tim', heart]) };

  const r = (n: number) => reduce22(n).value;
  const physics = [A.value, r(A.value + AE.value), AE.value, r(AE.value + E.value), E.value, CE.value, C.value];
  const energy = [B.value, r(B.value + BE.value), BE.value, r(BE.value + E.value), E.value, DE.value, D.value];
  const CHAKRAS = ['Sahasrara', 'Ajna', 'Vishuddha', 'Anahata', 'Manipura', 'Svadhisthana', 'Muladhara'];
  const rows = CHAKRAS.map((chakra, i) => ({ chakra, physics: physics[i]!, energy: energy[i]!, emotions: r(physics[i]! + energy[i]!) }));
  const sum = (k: 'physics' | 'energy' | 'emotions') => r(rows.reduce((s, x) => s + x[k], 0));
  const health = { rows, total: { physics: sum('physics'), energy: sum('energy'), emotions: sum('emotions') } };

  const oct = [A, F, B, G, C, H, D, I].map((p) => p.value);
  const ageCycle = oct.flatMap((a, i) => {
    const z = oct[(i + 1) % 8]!, mid = r(a + z), q1 = r(a + mid), q3 = r(mid + z);
    return ([[0, a], [1.25, r(a + q1)], [2.5, q1], [3.75, r(q1 + mid)], [5, mid], [6.25, r(mid + q3)], [7.5, q3], [8.75, r(q3 + z)]] as const)
      .map(([o, value]) => ({ age: i * 10 + o, value, major: o === 0 || o === 5 }));
  });
  return {
    A, B, C, D, E, F, G, H, I, karmicTail: tail, arms, ancestors: { n, F1, F2, G1, G2, H1, H2, I1, I2 }, nearCentre,
    purposes: { sky, earth, personal, male, female, social, spiritual }, love, money, health, ageCycle,
  };
}

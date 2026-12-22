// Random births must give complete results (the compiler checks the shapes, not NaN or undefined), and the birth input
// check must accept the limits and refuse everything past them.
import fc from 'fast-check';
import { expect, it } from 'vitest';
import { normalizeBirth, parseBirth, LUNAR_MIN_YEAR, LUNAR_MAX_YEAR } from './time/index.js';
import { destinyMatrix } from './matrix/index.js';
import { numerology } from './numerology/index.js';
import { bazi } from './bazi/index.js';
import { westernChart } from './western/index.js';
import { tuvi } from './tuvi/index.js';

const int = (min: number, max: number) => fc.integer({ min, max });
const time = fc.option(fc.record({ h: int(0, 23), mi: int(0, 59) }));
const holes = (v: unknown, path = ''): string[] => v === undefined || (typeof v === 'number' && !Number.isFinite(v)) ? [path]
  : typeof v === 'object' && v !== null ? Object.entries(v).flatMap(([k, x]) => holes(x, `${path}.${k}`)) : [];
const energies = (v: unknown): number[] => typeof v !== 'object' || v === null ? [] : Object.entries(v).flatMap(([k, x]) => typeof x === 'number' && k !== 'age' ? [x] : energies(x));

it('every engine result is complete', () => {
  const birth = fc.record({
    date: fc.record({ kind: fc.constant('solar' as const), y: int(1800, 2100), m: int(1, 12), d: int(1, 28) }), time,
    gender: fc.constantFrom('male' as const, 'female' as const),
    place: fc.record({ name: fc.constant('x'), lat: fc.double({ min: -80, max: 80, noNaN: true }), lon: fc.double({ min: -180, max: 180, noNaN: true }), country: fc.constant('VN' as const) }),
    options: fc.record({ trueSolarTime: fc.boolean(), lateZiNextDay: fc.boolean() }),
  });
  fc.assert(fc.property(birth, int(1800, 2220), fc.constantFrom('placidus' as const, 'wholeSign' as const, 'equal' as const), (b, forYear, houseSystem) => {
    const m = normalizeBirth(b);
    const matrix = destinyMatrix({ birth: m.civil });
    const results = [
      matrix, numerology({ fullName: ' Lý  Thị Mỹ Duyên ', birth: m.civil, forYear, forMonth: 5 }),
      bazi(m, { forYear }), westernChart(m, { houseSystem, minorAspects: true }), ...(m.timeKnown ? [tuvi(m, { forYear })] : []),
    ];
    expect(results.flatMap((r) => holes(r, r === matrix ? 'matrix' : ''))).toEqual([]);
    expect(energies(matrix).filter((e) => !Number.isInteger(e) || e < 1 || e > 22)).toEqual([]);
    expect([matrix.health.rows.length, matrix.ageCycle.length]).toEqual([7, 64]);
  }), { numRuns: 150 });
}, 60_000);

it('the birth input check: limits, wrong types and defaults', () => {
  const good = { date: { kind: 'lunar', y: 1998, m: 2, d: 23, leap: false }, time: { h: 9, mi: 30 }, gender: 'female', name: 'An', place: { name: 'x', lat: 21, lon: 105.8, country: 'other', zone: 'Asia/Tokyo' }, options: { utcOffsetMinutes: 420, vnRegion: 'north', lunarCalendar: 'cn', trueSolarTime: true, lateZiNextDay: false } };
  const set = (path: string, v: unknown) => { const c = structuredClone(good) as Record<string, any>, k = path.split('.'), last = k.pop()!; k.reduce((o, x) => o[x], c)[last] = v; return c; };
  const range = (min: number, max: number) => ({ ok: [min, max], bad: [min - 1, max + 1, NaN, Infinity] as unknown[] });
  const whole = (min: number, max: number) => { const r = range(min, max); return { ok: r.ok, bad: [...r.bad, min + 0.5] }; };
  const text = (max: number) => ({ ok: ['', 'y'.repeat(max)], bad: ['y'.repeat(max + 1)] });
  const words = (...ok: unknown[]) => ({ ok, bad: ['', 'other thing'] });
  const optional = <T extends { ok: unknown[]; bad: unknown[] }>(r: T) => ({ ok: [...r.ok, undefined], bad: r.bad });
  const rules: Record<string, { ok: unknown[]; bad: unknown[] }> = {
    date: words(), 'date.kind': words('solar', 'lunar'), 'date.y': whole(LUNAR_MIN_YEAR, LUNAR_MAX_YEAR), 'date.m': whole(1, 12), 'date.d': whole(1, 30), 'date.leap': words(true, false),
    time: { ok: [null], bad: [] }, 'time.h': whole(0, 23), 'time.mi': whole(0, 59), gender: words('male', 'female'), name: optional(text(200)),
    place: words(), 'place.name': text(200), 'place.lat': range(-90, 90), 'place.lon': range(-180, 180), 'place.country': words('VN', 'other'), 'place.zone': optional(text(64)),
    options: optional(words()), 'options.utcOffsetMinutes': optional(range(-720, 840)), 'options.vnRegion': optional(words('north', 'south')),
    'options.lunarCalendar': optional(words('auto', 'vn-utc7', 'vn-utc8', 'cn')), 'options.trueSolarTime': optional(words(true, false)), 'options.lateZiNextDay': optional(words(true, false)),
  };
  for (const [path, { ok, bad }] of Object.entries(rules)) {
    for (const v of ok) expect(() => parseBirth(set(path, v)), `${path} = ${v}`).not.toThrow();
    for (const v of [...bad, [], 7777, ...(ok.includes(null) ? [] : [null]), ...(ok.includes(undefined) ? [] : [undefined])]) expect(() => parseBirth(set(path, v)), `${path} = ${v}`).toThrow(`${path}: invalid`);
  }
  for (const v of [null, undefined, 'x', [], 5]) expect(() => parseBirth(v)).toThrow('input: invalid');
  expect(() => parseBirth(set('date', { kind: 'solar', y: 2000, m: 1, d: 31 }))).not.toThrow();
  expect(() => parseBirth(set('date', { kind: 'solar', y: 2000, m: 1, d: 32 }))).toThrow('date.d: invalid');
  expect(parseBirth(good)).toEqual(good);
  expect(parseBirth({ ...good, extra: 1 })).toEqual(good);
  expect(parseBirth(set('options', undefined)).options).toEqual({ lunarCalendar: 'auto', trueSolarTime: false, lateZiNextDay: true });
});

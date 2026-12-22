// The schemas run here instead of on every visit: random births must give results that fit them exactly, and the
// hand-written input check must accept, refuse and fill in exactly what the input schema does.
import fc from 'fast-check';
import { expect, it } from 'vitest';
import { normalizeBirth, parseBirth, LUNAR_MIN_YEAR, LUNAR_MAX_YEAR } from './time/index.js';
import { BirthInput } from './time/schema.js';
import { destinyMatrix } from './matrix/index.js';
import { MatrixResult } from './matrix/schema.js';
import { numerology } from './numerology/index.js';
import { NumerologyResult } from './numerology/schema.js';
import { bazi } from './bazi/index.js';
import { BaziResult } from './bazi/schema.js';
import { westernChart } from './western/index.js';
import { WesternResult } from './western/schema.js';
import { tuvi } from './tuvi/index.js';
import { TuviResult } from './tuvi/schema.js';

const int = (min: number, max: number) => fc.integer({ min, max });
const time = fc.option(fc.record({ h: int(0, 23), mi: int(0, 59) }));
const fits = (schema: { parse: (v: unknown) => unknown }, result: unknown) => expect(schema.parse(result)).toEqual(result);

it('every engine result fits its schema', () => {
  const birth = fc.record({
    date: fc.record({ kind: fc.constant('solar' as const), y: int(1800, 2100), m: int(1, 12), d: int(1, 28) }), time,
    gender: fc.constantFrom('male' as const, 'female' as const),
    place: fc.record({ name: fc.constant('x'), lat: fc.double({ min: -80, max: 80, noNaN: true }), lon: fc.double({ min: -180, max: 180, noNaN: true }), country: fc.constant('VN' as const) }),
    options: fc.record({ trueSolarTime: fc.boolean(), lateZiNextDay: fc.boolean() }),
  });
  fc.assert(fc.property(birth, int(1800, 2220), fc.constantFrom('placidus' as const, 'wholeSign' as const, 'equal' as const), (b, forYear, houseSystem) => {
    const m = normalizeBirth(b);
    fits(MatrixResult, destinyMatrix({ birth: m.civil }));
    fits(NumerologyResult, numerology({ fullName: ' Lý  Thị Mỹ Duyên ', birth: m.civil, forYear, forMonth: 5 }));
    fits(BaziResult, bazi(m, { forYear }));
    fits(WesternResult, westernChart(m, { houseSystem, minorAspects: true }));
    if (m.timeKnown) fits(TuviResult, tuvi(m, { forYear }));
  }), { numRuns: 150 });
}, 60_000);

it('the birth input check agrees with its schema', () => {
  // each field is usually right and sometimes wrong, missing or of another type
  const odd = fc.constantFrom<unknown>(undefined, null, '', 'x', 0, -1, 1.5, 13, 31, 99999, NaN, Infinity, true, [], {}, 'y'.repeat(201));
  const mostly = (a: fc.Arbitrary<unknown>) => fc.oneof({ weight: 24, arbitrary: a }, { weight: 1, arbitrary: odd });
  const year = int(LUNAR_MIN_YEAR - 1, LUNAR_MAX_YEAR + 1);
  const raw = mostly(fc.record({
    date: mostly(fc.record({ kind: mostly(fc.constantFrom('solar', 'lunar')), y: mostly(year), m: mostly(int(1, 12)), d: mostly(int(1, 31)), leap: mostly(fc.boolean()) }, { requiredKeys: ['kind', 'y', 'm', 'd'] })),
    time: mostly(fc.option(fc.record({ h: mostly(int(0, 24)), mi: mostly(int(0, 60)) }))),
    gender: mostly(fc.constantFrom('male', 'female')),
    name: mostly(fc.string()),
    place: mostly(fc.record({ name: mostly(fc.string()), lat: mostly(fc.double({ min: -91, max: 91 })), lon: mostly(fc.double({ min: -181, max: 181 })), country: mostly(fc.constantFrom('VN', 'other')), zone: mostly(fc.constant('Asia/Tokyo')) }, { requiredKeys: ['name', 'lat', 'lon', 'country'] })),
    options: mostly(fc.record({ utcOffsetMinutes: mostly(fc.double({ min: -721, max: 841 })), vnRegion: mostly(fc.constantFrom('north', 'south')), lunarCalendar: mostly(fc.constantFrom('auto', 'vn-utc7', 'vn-utc8', 'cn')), trueSolarTime: mostly(fc.boolean()), lateZiNextDay: mostly(fc.boolean()), extra: fc.constant(1) }, { requiredKeys: [] })),
  }, { requiredKeys: ['date', 'time', 'gender', 'place'] }));
  let good = 0;
  fc.assert(fc.property(raw, (r) => {
    const spec = BirthInput.safeParse(r);
    if (spec.success) { good++; expect(parseBirth(r)).toEqual(spec.data); } else expect(() => parseBirth(r)).toThrow(/^[\w.]+: invalid$/);
  }), { numRuns: 5000 });
  expect(good).toBeGreaterThan(500); // both sides were exercised
});

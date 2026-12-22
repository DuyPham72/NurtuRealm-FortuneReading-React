// The shape of the birth input. Zod runs in tests only: they check that the hand-written check in birth.ts agrees
// with this schema. The app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';
import { LUNAR_MIN_YEAR, LUNAR_MAX_YEAR } from './lunar.js';

const year = z.number().int().min(LUNAR_MIN_YEAR).max(LUNAR_MAX_YEAR);
export const BirthInput = z.object({
  date: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('solar'), y: year, m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
    z.object({ kind: z.literal('lunar'), y: year, m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(30), leap: z.boolean() }),
  ]),
  time: z.object({ h: z.number().int().min(0).max(23), mi: z.number().int().min(0).max(59) }).nullable(),
  gender: z.enum(['male', 'female']),
  name: z.string().max(200).optional(),
  place: z.object({
    name: z.string().max(200),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
    country: z.enum(['VN', 'other']),
    zone: z.string().max(64).optional(), // IANA zone for places outside Vietnam
  }),
  options: z.object({
    /** Manual UTC offset in minutes; overrides the timezone lookup. */
    utcOffsetMinutes: z.number().min(-720).max(840).optional(),
    /** Force the Vietnamese region (north/south) for the 1954–1975 timezone and calendar rules. */
    vnRegion: z.enum(['north', 'south']).optional(),
    lunarCalendar: z.enum(['auto', 'vn-utc7', 'vn-utc8', 'cn']).default('auto'),
    /** Use true solar time for the chart day/hour (Bát Tự, Tử Vi). Off by default. */
    trueSolarTime: z.boolean().default(false),
    /** 23:00–23:59 belongs to the next day (giờ Tý đầu ngày) — common Vietnamese practice. */
    lateZiNextDay: z.boolean().default(true),
  }).default({ lunarCalendar: 'auto', trueSolarTime: false, lateZiNextDay: true }),
});
export type BirthInput = z.input<typeof BirthInput>;
export type ParsedBirthInput = z.output<typeof BirthInput>;

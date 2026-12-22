// The shape of the western engine's input and result. Zod runs in tests only (engines/src/schemas.test.ts);
// the app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';

export const WesternOptions = z.object({
  houseSystem: z.enum(['placidus', 'wholeSign', 'equal']).default('placidus'),
  orbs: z.object({
    conjunction: z.number().min(0).max(15).default(8), opposition: z.number().min(0).max(15).default(8),
    trine: z.number().min(0).max(15).default(7), square: z.number().min(0).max(15).default(7),
    sextile: z.number().min(0).max(15).default(5), quincunx: z.number().min(0).max(15).default(3),
    semisextile: z.number().min(0).max(15).default(2),
  }).default({ conjunction: 8, opposition: 8, trine: 7, square: 7, sextile: 5, quincunx: 3, semisextile: 2 }),
  minorAspects: z.boolean().default(false),
});
export type WesternOptions = z.input<typeof WesternOptions>;
/** With the defaults filled in. */
export type FullWesternOptions = z.output<typeof WesternOptions>;

const Position = z.object({ body: z.string(), name: z.string(), lon: z.number(), speed: z.number(), retrograde: z.boolean(), sign: z.number().int(), signName: z.string(), degree: z.number(), house: z.number().int().nullable(), dignity: z.string().nullable() });
export const WesternResult = z.object({
  positions: z.array(Position),
  angles: z.object({ asc: z.number(), mc: z.number() }).nullable(),
  houses: z.object({ system: z.string(), cusps: z.array(z.number()) }).nullable(),
  aspects: z.array(z.object({ a: z.string(), b: z.string(), type: z.string(), orb: z.number(), applying: z.boolean() })),
  distribution: z.object({ element: z.record(z.string(), z.number()), modality: z.record(z.string(), z.number()) }),
  /** Ruler of each house cusp's sign, and the house each ruler sits in. */
  houseRulers: z.array(z.object({ house: z.number().int(), sign: z.string(), modern: z.string(), traditional: z.string(), modernIn: z.number().int().nullable(), traditionalIn: z.number().int().nullable() })).nullable(),
  warnings: z.array(z.object({ code: z.string(), message: z.string() })),
  method: z.array(z.string()),
});
export type WesternResult = z.infer<typeof WesternResult>;

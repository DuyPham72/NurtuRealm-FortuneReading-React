// The shape of the bazi engine's input and result. Zod runs in tests only (engines/src/schemas.test.ts);
// the app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';

export const BaziOptions = z.object({
  /** Weights for hidden stems by position (main, middle, residual) when counting elements. */
  hiddenWeights: z.tuple([z.number().min(0), z.number().min(0), z.number().min(0)]).default([1, 0.5, 0.3]),
  /** Season factor for the month branch in the strength score. */
  monthFactor: z.number().min(1).max(5).default(2),
  /** Year for lưu niên. */
  forYear: z.number().int().min(1800).max(2300).optional(),
});
export type BaziOptions = z.input<typeof BaziOptions>;
/** With the defaults filled in. */
export type FullBaziOptions = z.output<typeof BaziOptions>;

const Pillar = z.object({
  stem: z.number().int(), branch: z.number().int(), name: z.string(), han: z.string(),
  nayin: z.string(), nayinHan: z.string(), nayinElement: z.string(),
  /** Thập thần of the stem relative to the day master (null for the day pillar itself). */
  tenGod: z.string().nullable(),
  hidden: z.array(z.object({ stem: z.string(), han: z.string(), tenGod: z.string() })),
  /** Thập nhị trường sinh: the day master's life stage on this pillar's branch. */
  lifeStage: z.string(),
  /** The branch is one of the day pillar's two void branches (không vong). */
  void: z.boolean(),
});
export type Pillar = z.infer<typeof Pillar>;

export const BaziResult = z.object({
  pillars: z.object({ year: Pillar, month: Pillar, day: Pillar, hour: Pillar.nullable() }),
  dayMaster: z.object({ stem: z.string(), element: z.string(), yang: z.boolean() }),
  /** Không vong of the day pillar (the two branches left over in its ten-day group). */
  voidBranches: z.array(z.string()),
  /** Hợp, xung, hình, hại, phá among the pillars' stems and branches. */
  relations: z.array(z.object({ kind: z.string(), tone: z.enum(['hợp', 'xung']), pillars: z.array(z.enum(['year', 'month', 'day', 'hour'])), text: z.string() })),
  elements: z.record(z.string(), z.number()),
  strength: z.object({ score: z.number(), verdict: z.enum(['vượng', 'nhược']), method: z.string() }),
  /** Gợi ý dụng thần: element groups that balance the day master; a suggestion, not a ruling. */
  usefulElements: z.object({ elements: z.array(z.string()), reason: z.string() }),
  luck: z.object({
    forward: z.boolean(),
    start: z.object({ years: z.number().int(), months: z.number().int(), days: z.number().int(), ageYears: z.number() }),
    /** 10-year periods; startYear is the solar year in which the period begins. */
    periods: z.array(z.object({ name: z.string(), han: z.string(), startAge: z.number(), startYear: z.number().int() })),
  }),
  annual: z.object({ year: z.number().int(), name: z.string(), han: z.string() }).optional(),
  method: z.array(z.string()),
});
export type BaziResult = z.infer<typeof BaziResult>;

// The shape of the numerology engine's input and result. Zod runs in tests only (engines/src/schemas.test.ts);
// the app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';
import { NUMBER_KEYS } from './index.js';

export const NumerologyInput = z.object({
  fullName: z.string().trim().min(1).max(200),
  birth: z.object({ y: z.number().int().min(1800).max(2300), m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
  /** Year for Năm cá nhân / Tháng cá nhân. */
  forYear: z.number().int().min(1800).max(2300),
  forMonth: z.number().int().min(1).max(12).optional(),
  options: z.object({
    /** 'sum-all': add every digit of dd/mm/yyyy (common in Vietnamese books). 'reduce-parts': reduce day, month, year first. */
    lifePath: z.enum(['sum-all', 'reduce-parts']).default('sum-all'),
    /** 'vowel' (default): Y is always a vowel, as in Vietnamese (a ă â e ê i o ô ơ u ư y), so DUY, NGUYỄN, THÙY
     *  count it with the vowels. 'auto': English-style, a vowel only when its name part has no other vowel
     *  (the Thần-số-học.pdf worked example). 'consonant': always a consonant. */
    y: z.enum(['auto', 'vowel', 'consonant']).default('vowel'),
    keepMasters: z.boolean().default(true),
  }).default({ lifePath: 'sum-all', y: 'vowel', keepMasters: true }),
});
export type NumerologyInput = z.input<typeof NumerologyInput>;

export const NumberResult = z.object({
  value: z.number().int(),
  master: z.boolean(),
  /** The total before the final reduction (e.g. 19 for Sứ mệnh 19/1). */
  compound: z.number().int(),
  /** The karmic debt number (13, 14, 16, 19) this number passes through, if any. */
  karmicDebt: z.number().int().nullable(),
  /** How the number is written: "19/1", "22/4", or just "6". */
  display: z.string(),
  steps: z.string(),
});
export type NumberResult = z.infer<typeof NumberResult>;

export const NumerologyResult = z.object({
  system: z.literal('pythagorean'),
  normalizedName: z.string(),
  /** Số Chủ đạo / Đường đời. */
  lifePath: NumberResult,
  /** Số Sứ mệnh: every letter of the full birth name. */
  expression: NumberResult,
  /** Số Linh hồn (Động lực linh hồn): vowels. */
  soulUrge: NumberResult,
  /** Số Nhân cách: consonants. */
  personality: NumberResult,
  /** Số Thái độ: day + month. */
  attitude: NumberResult,
  /** Số Ngày sinh (điểm mạnh ngày sinh). */
  birthday: NumberResult,
  /** Số Trưởng thành: Đường đời + Sứ mệnh. */
  maturity: NumberResult,
  personalYear: NumberResult,
  personalMonth: NumberResult.optional(),
  /** Numbers that carry a karmic debt (Số nợ nghiệp). */
  karmicDebts: z.array(z.object({ number: z.enum(NUMBER_KEYS), debt: z.number().int() })),
  /** Pythagoras birth chart: count of each digit 1–9 in dd/mm/yyyy. */
  chart: z.record(z.string(), z.number().int()),
  /** Arrows: keys like 'full:1-5-9' or 'empty:3-6-9'. */
  arrows: z.array(z.string()),
  /** Biểu đồ tên: how many letters of the name carry each digit 1–9. */
  nameChart: z.record(z.string(), z.number().int()),
  /** Biểu đồ tổng hợp (birth + name) and the arrows read on it. */
  combinedChart: z.record(z.string(), z.number().int()),
  combinedArrows: z.array(z.string()),
  nameArrows: z.array(z.string()),
  /** Four pinnacles (đỉnh cao) and four challenges (thử thách), with their age spans (to: null = rest of life). */
  pinnacles: z.array(z.object({ value: z.number().int(), display: z.string(), from: z.number().int(), to: z.number().int().nullable(), steps: z.string() })),
  challenges: z.array(z.object({ value: z.number().int(), from: z.number().int(), to: z.number().int().nullable(), steps: z.string() })),
  /** Digits missing from the name (bài học), the most frequent digit(s) in it (đam mê ẩn), and the balance number. */
  karmicLessons: z.array(z.number().int()),
  hiddenPassion: z.array(z.number().int()),
  balance: NumberResult,
  /** Bridge numbers: the gap between Đường đời and Sứ mệnh, and between Linh hồn and Nhân cách. */
  bridges: z.object({ lifeExpression: z.number().int(), soulPersonality: z.number().int() }),
  /** Age reached in forYear (forYear − birth year), used to pick the current pinnacle and challenge. */
  age: z.number().int(),
  options: z.object({ lifePath: z.string(), y: z.string(), keepMasters: z.boolean() }),
});
export type NumerologyResult = z.infer<typeof NumerologyResult>;

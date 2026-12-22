// The shape of the numerology engine's input and result (types only).
import type { NUMBER_KEYS } from './index.js';

export interface NumerologyInput {
  fullName: string;
  birth: { y: number; m: number; d: number };
  /** Year for Năm cá nhân / Tháng cá nhân. */
  forYear: number;
  forMonth?: number | undefined;
  options?: {
    /** 'sum-all' (default): add every digit of dd/mm/yyyy (common in Vietnamese books). 'reduce-parts': reduce day, month, year first. */
    lifePath?: 'sum-all' | 'reduce-parts' | undefined;
    /** 'vowel' (default): Y is always a vowel, as in Vietnamese (a ă â e ê i o ô ơ u ư y), so DUY, NGUYỄN, THÙY
     *  count it with the vowels. 'auto': English-style, a vowel only when its name part has no other vowel
     *  (the Thần-số-học.pdf worked example). 'consonant': always a consonant. */
    y?: 'auto' | 'vowel' | 'consonant' | undefined;
    /** Default true. */
    keepMasters?: boolean | undefined;
  } | undefined;
}

export interface NumberResult {
  value: number,
  master: boolean,
  /** The total before the final reduction (e.g. 19 for Sứ mệnh 19/1). */
  compound: number,
  /** The karmic debt number (13, 14, 16, 19) this number passes through, if any. */
  karmicDebt: number | null,
  /** How the number is written: "19/1", "22/4", or just "6". */
  display: string,
  steps: string,
}

export interface NumerologyResult {
  system: 'pythagorean',
  normalizedName: string,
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
  /** The year personalYear is for. */
  forYear: number,
  personalMonth?: NumberResult,
  /** Numbers that carry a karmic debt (Số nợ nghiệp). */
  karmicDebts: Array<{ number: (typeof NUMBER_KEYS)[number], debt: number }>,
  /** Pythagoras birth chart: count of each digit 1–9 in dd/mm/yyyy. */
  chart: Record<string, number>,
  /** Arrows: keys like 'full:1-5-9' or 'empty:3-6-9'. */
  arrows: Array<string>,
  /** Biểu đồ tên: how many letters of the name carry each digit 1–9. */
  nameChart: Record<string, number>,
  /** Biểu đồ tổng hợp (birth + name) and the arrows read on it. */
  combinedChart: Record<string, number>,
  combinedArrows: Array<string>,
  nameArrows: Array<string>,
  /** Four pinnacles (đỉnh cao) and four challenges (thử thách), with their age spans (to: null = rest of life). */
  pinnacles: Array<{ value: number, display: string, from: number, to: number | null, steps: string }>,
  challenges: Array<{ value: number, from: number, to: number | null, steps: string }>,
  /** Digits missing from the name (bài học), the most frequent digit(s) in it (đam mê ẩn), and the balance number. */
  karmicLessons: Array<number>,
  hiddenPassion: Array<number>,
  balance: NumberResult,
  /** Bridge numbers: the gap between Đường đời and Sứ mệnh, and between Linh hồn and Nhân cách. */
  bridges: { lifeExpression: number, soulPersonality: number },
  /** Age reached in forYear (forYear − birth year), used to pick the current pinnacle and challenge. */
  age: number,
  options: { lifePath: string, y: string, keepMasters: boolean },
}

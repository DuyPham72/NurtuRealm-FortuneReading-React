// The shape of the bazi engine's input and result (types only).

/** With the defaults filled in. */
export interface FullBaziOptions {
  /** Weights for hidden stems by position (main, middle, residual) when counting elements. Default 1, 0.5, 0.3. */
  hiddenWeights: [number, number, number];
  /** Season factor for the month branch in the strength score. Default 2. */
  monthFactor: number;
  /** Year for lưu niên. */
  forYear?: number | undefined;
}
export type BaziOptions = Partial<FullBaziOptions>;

export interface Pillar {
  stem: number, branch: number, name: string, han: string,
  nayin: string, nayinHan: string, nayinElement: string,
  /** Thập thần of the stem relative to the day master (null for the day pillar itself). */
  tenGod: string | null,
  hidden: Array<{ stem: string, han: string, tenGod: string }>,
  /** Thập nhị trường sinh: the day master's life stage on this pillar's branch. */
  lifeStage: string,
  /** The branch is one of the day pillar's two void branches (không vong). */
  void: boolean,
}

export interface BaziResult {
  pillars: { year: Pillar, month: Pillar, day: Pillar, hour: Pillar | null },
  dayMaster: { stem: string, element: string, yang: boolean },
  /** Không vong of the day pillar (the two branches left over in its ten-day group). */
  voidBranches: Array<string>,
  /** Hợp, xung, hình, hại, phá among the pillars' stems and branches. */
  relations: Array<{ kind: string, tone: 'hợp' | 'xung', pillars: Array<'year' | 'month' | 'day' | 'hour'>, text: string }>,
  elements: Record<string, number>,
  strength: { score: number, verdict: 'vượng' | 'nhược', method: string },
  /** Gợi ý dụng thần: element groups that balance the day master; a suggestion, not a ruling. */
  usefulElements: { elements: Array<string>, reason: string },
  luck: {
    forward: boolean,
    start: { years: number, months: number, days: number, ageYears: number },
    /** 10-year periods; startYear is the solar year in which the period begins. */
    periods: Array<{ name: string, han: string, startAge: number, startYear: number }>,
  },
  annual?: { year: number, name: string, han: string },
  method: Array<string>,
}

// The shape of the western engine's input and result (types only).

/** With the defaults filled in. */
export interface FullWesternOptions {
  /** Default 'placidus'. */
  houseSystem: 'placidus' | 'wholeSign' | 'equal';
  /** Degrees; the defaults are ORBS in index.ts. */
  orbs: Record<'conjunction' | 'opposition' | 'trine' | 'square' | 'sextile' | 'quincunx' | 'semisextile', number>;
  /** Default false. */
  minorAspects: boolean;
}
export type WesternOptions = Partial<Omit<FullWesternOptions, 'orbs'>> & { orbs?: Partial<FullWesternOptions['orbs']> };

export interface Position { body: string, name: string, lon: number, speed: number, retrograde: boolean, sign: number, signName: string, degree: number, house: number | null, dignity: string | null }
export interface WesternResult {
  positions: Array<Position>,
  /** `mcHouse`: with Equal or Whole Sign houses the MC can fall outside house 10. */
  angles: { asc: number, mc: number, mcHouse: number } | null,
  houses: { system: string, cusps: Array<number> } | null,
  aspects: Array<{ a: string, b: string, type: string, orb: number, applying: boolean }>,
  distribution: { element: Record<string, number>, modality: Record<string, number> },
  /** Ruler of each house cusp's sign, and the house each ruler sits in. */
  houseRulers: Array<{ house: number, sign: string, modern: string, traditional: string, modernIn: number | null, traditionalIn: number | null }> | null,
  warnings: Array<{ code: string, message: string }>,
  method: Array<string>,
}

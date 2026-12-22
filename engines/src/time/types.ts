// The shape of the birth input (types only); parseBirth in birth.ts checks the limits.
interface YearMonthDay { y: number; m: number; d: number }
interface Options {
  /** Manual UTC offset in minutes; overrides the timezone lookup. */
  utcOffsetMinutes?: number | undefined;
  /** Force the Vietnamese region (north/south) for the 1954–1975 timezone and calendar rules. */
  vnRegion?: 'north' | 'south' | undefined;
  /** Default 'auto'. */
  lunarCalendar: 'auto' | 'vn-utc7' | 'vn-utc8' | 'cn';
  /** Use true solar time for the chart day/hour (Bát Tự, Tử Vi). Off by default. */
  trueSolarTime: boolean;
  /** 23:00–23:59 belongs to the next day (giờ Tý đầu ngày), common Vietnamese practice. On by default. */
  lateZiNextDay: boolean;
}
/** With the defaults filled in. */
export interface ParsedBirthInput {
  date: ({ kind: 'solar' } & YearMonthDay) | ({ kind: 'lunar'; leap: boolean } & YearMonthDay);
  time: { h: number; mi: number } | null;
  gender: 'male' | 'female';
  name?: string | undefined;
  /** zone: IANA zone, for places outside Vietnam. */
  place: { name: string; lat: number; lon: number; country: 'VN' | 'other'; zone?: string | undefined };
  options: Options;
}
export type BirthInput = Omit<ParsedBirthInput, 'options'> & { options?: { [K in keyof Options]?: Options[K] | undefined } | undefined };

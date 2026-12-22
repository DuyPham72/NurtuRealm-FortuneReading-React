// Normalise raw form / URL input into one BirthMoment shared by every engine.
import { jdnFromYmd, ymdFromJdn, isValidYmd } from './jdn.js';
import { lunarFromJdn, jdnFromLunar, LUNAR_MIN_YEAR, LUNAR_MAX_YEAR, type LunarDate } from './lunar.js';
import { pickCalendar, meridianOf, calendarLabel, type LunarCalendarUsed } from './calendar.js';
import { wallToUtc, regionOfLat, nearDmz, zoneLabel, type ZoneSpec, type VnRegion } from './tz.js';
import { trueSolarOffsetMinutes } from './solar-time.js';
import type { Warning } from './warnings.js';
import type { BirthInput, ParsedBirthInput } from './types.js';
export type { BirthInput };

export interface WallTime { y: number; m: number; d: number; h: number; mi: number }

export interface BirthMoment {
  input: ParsedBirthInput;
  timeKnown: boolean;
  /** Civil (clock) time at the birthplace. With unknown time, h/mi are 12:00 placeholders. */
  civil: WallTime;
  /** UTC instant (ISO). With unknown time: local noon. */
  utc: string;
  utcOffsetMinutes: number;
  zone: string;
  vnRegion?: VnRegion;
  /** Local apparent solar time (always computed when the time is known). */
  trueSolar?: WallTime;
  /** The clock used for the chart day and hour (civil or true solar, after the giờ Tý rule). */
  chart: { jdn: number; ymd: { y: number; m: number; d: number }; hourBranch: number | null; clock: 'civil' | 'trueSolar' };
  lunar: LunarDate & { calendar: LunarCalendarUsed; calendarLabel: string };
  warnings: Warning[];
}

const wallMs = (w: WallTime) => Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi);
const fromMs = (ms: number): WallTime => {
  const d = new Date(ms);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
};
/** Earthly branch index of the hour: 0 = Tý (23:00–00:59), 1 = Sửu, … 11 = Hợi. */
export const hourBranch = (h: number) => Math.floor(((h + 1) % 24) / 2);

export class BirthInputError extends Error {}

/** Checks untrusted input (the form, or what an older version saved) and fills in the defaults. */
export function parseBirth(raw: unknown): ParsedBirthInput {
  type Obj = Record<string, unknown>;
  const need = (ok: boolean, path: string) => { if (!ok) throw new BirthInputError(`${path}: invalid`); };
  const obj = (v: unknown, path: string) => { need(typeof v === 'object' && v !== null && !Array.isArray(v), path); return v as Obj; };
  const num = (o: Obj, k: string, min: number, max: number, path: string, int = true) => {
    const v = o[k];
    need(typeof v === 'number' && v >= min && v <= max && (!int || Number.isInteger(v)), `${path}.${k}`);
    return v as number;
  };
  const str = (o: Obj, k: string, max: number, path: string) => { need(typeof o[k] === 'string' && (o[k] as string).length <= max, path); return o[k] as string; };
  const oneOf = <T extends string>(v: unknown, all: readonly T[], path: string) => { need(all.includes(v as T), path); return v as T; };
  const bool = (v: unknown, path: string) => { need(typeof v === 'boolean', path); return v as boolean; };

  const r = obj(raw, 'input'), d = obj(r.date, 'date'), p = obj(r.place, 'place'), o = r.options === undefined ? {} : obj(r.options, 'options');
  const kind = oneOf(d.kind, ['solar', 'lunar'], 'date.kind');
  const ymd = { y: num(d, 'y', LUNAR_MIN_YEAR, LUNAR_MAX_YEAR, 'date'), m: num(d, 'm', 1, 12, 'date'), d: num(d, 'd', 1, kind === 'solar' ? 31 : 30, 'date') };
  const t = r.time === null ? null : obj(r.time, 'time');
  return {
    date: kind === 'solar' ? { kind, ...ymd } : { kind, ...ymd, leap: bool(d.leap, 'date.leap') },
    time: t && { h: num(t, 'h', 0, 23, 'time'), mi: num(t, 'mi', 0, 59, 'time') },
    gender: oneOf(r.gender, ['male', 'female'], 'gender'),
    ...(r.name === undefined ? {} : { name: str(r, 'name', 200, 'name') }),
    place: {
      name: str(p, 'name', 200, 'place.name'), lat: num(p, 'lat', -90, 90, 'place', false), lon: num(p, 'lon', -180, 180, 'place', false),
      country: oneOf(p.country, ['VN', 'other'], 'place.country'), ...(p.zone === undefined ? {} : { zone: str(p, 'zone', 64, 'place.zone') }),
    },
    options: {
      ...(o.utcOffsetMinutes === undefined ? {} : { utcOffsetMinutes: num(o, 'utcOffsetMinutes', -720, 840, 'options', false) }),
      ...(o.vnRegion === undefined ? {} : { vnRegion: oneOf(o.vnRegion, ['north', 'south'] as const, 'options.vnRegion') }),
      lunarCalendar: oneOf(o.lunarCalendar === undefined ? 'auto' : o.lunarCalendar, ['auto', 'vn-utc7', 'vn-utc8', 'cn'], 'options.lunarCalendar'),
      trueSolarTime: bool(o.trueSolarTime === undefined ? false : o.trueSolarTime, 'options.trueSolarTime'),
      lateZiNextDay: bool(o.lateZiNextDay === undefined ? true : o.lateZiNextDay, 'options.lateZiNextDay'),
    },
  };
}

export function normalizeBirth(raw: unknown): BirthMoment {
  const input = parseBirth(raw);
  const { place, options } = input;
  const warnings: Warning[] = [];
  const vnRegion = place.country === 'VN' ? (options.vnRegion ?? regionOfLat(place.lat)) : undefined;

  // 1. Civil date (convert a lunar input using the calendar that applied at the time).
  let civilJdn: number;
  if (input.date.kind === 'solar') {
    const ymd = { y: input.date.y, m: input.date.m, d: input.date.d };
    if (!isValidYmd(ymd)) throw new BirthInputError(`date: ${ymd.d}/${ymd.m}/${ymd.y} does not exist`);
    civilJdn = jdnFromYmd(ymd);
  } else {
    const l = { year: input.date.y, month: input.date.m, day: input.date.d, leap: input.date.leap };
    // The calendar choice depends on the date, which we are computing: use the approximate solar date.
    const approx = jdnFromYmd({ y: l.year, m: Math.min(12, l.month + 1), d: 1 });
    const { used } = pickCalendar(options.lunarCalendar, approx, vnRegion);
    try {
      civilJdn = jdnFromLunar(l, meridianOf(used));
      // the day found may lie past a calendar change (30/12/1967 in the North): then the other calendar decides
      const at = pickCalendar(options.lunarCalendar, civilJdn, vnRegion).used;
      if (at !== used) civilJdn = jdnFromLunar(l, meridianOf(at));
    } catch (e) { throw new BirthInputError(`date: ${(e as Error).message}`); }
  }
  const civilYmd = ymdFromJdn(civilJdn);
  const timeKnown = input.time !== null;
  const civil: WallTime = { ...civilYmd, h: input.time?.h ?? 12, mi: input.time?.mi ?? 0 };
  if (!timeKnown) warnings.push({ code: 'time.unknown', message: 'Không rõ giờ sinh: bản đồ sao bỏ cung nhà và Ascendant, Bát Tự chỉ có 3 trụ, Tử Vi cần chọn giờ.' });

  // 2. Timezone → UTC.
  let zone: ZoneSpec;
  if (options.utcOffsetMinutes !== undefined) zone = { kind: 'fixed', offsetMinutes: options.utcOffsetMinutes };
  else if (place.country === 'VN') zone = { kind: 'vn', region: vnRegion! };
  else if (place.zone) zone = { kind: 'iana', zone: place.zone };
  else throw new BirthInputError('place: a timezone or a manual UTC offset is required outside Vietnam');
  const res = wallToUtc(wallMs(civil), zone);
  warnings.push(...res.warnings);
  if (place.country === 'VN' && zone.kind === 'vn') {
    const y = civil.y;
    if (y >= 1945 && y <= 1975)
      warnings.push({ code: 'tz.vnHistory', message: `Giờ ở Việt Nam 1945–1975 thay đổi theo vùng và thời kỳ. Đang dùng ${zoneLabel(zone)}: UTC+${res.offsetMinutes / 60}. Nếu giờ trên giấy khai sinh theo múi khác, hãy nhập độ lệch UTC.` });
    if (y >= 1954 && y <= 1975 && nearDmz(place.lat) && !options.vnRegion)
      warnings.push({ code: 'tz.dmz', message: 'Nơi sinh gần vĩ tuyến 17 (giới tuyến 1954–1975): hãy chọn miền Bắc hay miền Nam trong Tuỳ chọn nâng cao.' });
    if (vnRegion === 'north' && y === 1954 && civil.m >= 9 && civil.m <= 11)
      warnings.push({ code: 'tz.hanoi1954', message: 'Miền Bắc chuyển từ UTC+8 sang UTC+7 vào tháng 10/1954, ngày chính xác không rõ.' });
  }

  // 3. True solar time and the chart clock.
  const trueSolar = timeKnown ? fromMs(res.utcMs + trueSolarOffsetMinutes(res.utcMs, place.lon, place.lat) * 60e3) : undefined;
  const useTrue = options.trueSolarTime && trueSolar !== undefined;
  const clock = useTrue ? trueSolar! : civil;
  let chartJdn = jdnFromYmd(clock);
  if (timeKnown && clock.h === 23 && options.lateZiNextDay) chartJdn += 1;

  // 4. Lunar date of the chart day.
  const cal = pickCalendar(options.lunarCalendar, chartJdn, vnRegion);
  warnings.push(...cal.warnings);
  const lunar = lunarFromJdn(chartJdn, meridianOf(cal.used));

  return {
    input,
    timeKnown,
    civil,
    utc: new Date(res.utcMs).toISOString(),
    utcOffsetMinutes: res.offsetMinutes,
    zone: zoneLabel(zone),
    ...(vnRegion ? { vnRegion } : {}),
    ...(trueSolar ? { trueSolar } : {}),
    chart: { jdn: chartJdn, ymd: ymdFromJdn(chartJdn), hourBranch: timeKnown ? hourBranch(clock.h) : null, clock: useTrue ? 'trueSolar' : 'civil' },
    lunar: { ...lunar, calendar: cal.used, calendarLabel: calendarLabel[cal.used] },
    warnings,
  };
}

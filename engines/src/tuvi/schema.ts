// The shape of the tuvi engine's input and result. Zod runs in tests only (engines/src/schemas.test.ts);
// the app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';

export const TuviOptions = z.object({
  tuHoa: z.enum(['vietnam', 'thienLuong']).default('vietnam'),
  /** Thiên Khôi / Thiên Việt by year stem. 'verse': "Giáp Mậu Canh ngưu dương, Ất Kỷ thử hầu hương, Bính Đinh trư kê vị,
   *  Nhâm Quý thố xà tàng, Lục Tân phùng mã hổ" (most quoted; also iztro). 'thienLuong': lasotuvi's table, which swaps
   *  Khôi/Việt for Đinh, Mậu, Canh, Nhâm. 'canhTan': the other common verse, "Canh Tân phùng Mã Hổ" (tuvi.cohoc.net). */
  khoiViet: z.enum(['verse', 'canhTan', 'thienLuong']).default('verse'),
  /** Thiên Giải: tháng Giêng ở Thân, đếm thuận. 'step' = one palace a month (most calculators, e.g. tuvi.cohoc.net);
   *  'thienLuong' = skipping a palace each month, as in Thiên Lương / lasotuvi. */
  thienGiai: z.enum(['step', 'thienLuong']).default('step'),
  /** Leap month: 'same' = count as the month it repeats (lasotuvi); 'split15' = days 1–15 that month, 16+ the next. */
  leapMonth: z.enum(['same', 'split15']).default('same'),
  /** Year for lưu niên (annual view). */
  forYear: z.number().int().min(1800).max(2300).optional(),
});
export type TuviOptions = z.input<typeof TuviOptions>;
/** With the defaults filled in. */
export type FullTuviOptions = z.output<typeof TuviOptions>;

const Star = z.object({ key: z.string(), id: z.number().int(), name: z.string(), element: z.string(), kind: z.number().int(), brightness: z.string().nullable() });
const Palace = z.object({
  /** Ngũ hành and âm dương of the palace's earthly branch. */
  element: z.string(), yang: z.boolean(),
  /** Relation between the Bản mệnh element and this palace's element. */
  menhRelation: z.enum(['hoa', 'menh_sinh_cung', 'cung_sinh_menh', 'menh_khac_cung', 'cung_khac_menh']),
  branch: z.number().int(), branchName: z.string(), name: z.string(), isBody: z.boolean(),
  /** Heavenly stem of the palace (Ngũ Hổ Độn from the year stem), e.g. "Bính" for Dần in a Giáp year. */
  stem: z.string(),
  majorStars: z.array(Star), stars: z.array(Star), tuan: z.boolean(), triet: z.boolean(),
  /** Starting age (tuổi mụ) of the 10-year đại hạn in this palace. */
  daiHan: z.number().int(),
  /** Year branch whose tiểu hạn falls in this palace. */
  tieuHan: z.string(),
});
export const TuviResult = z.object({
  lunar: z.object({ year: z.number().int(), month: z.number().int(), day: z.number().int(), leap: z.boolean(), monthUsed: z.number().int() }),
  yearCanChi: z.string(), hour: z.string(), gender: z.enum(['male', 'female']),
  menhPalace: z.number().int(), thanPalace: z.number().int(),
  cuc: z.object({ number: z.number().int(), name: z.string(), element: z.string() }),
  banMenh: z.object({ name: z.string(), element: z.string() }),
  cucMenhRelation: z.string(),
  /** Âm dương of the birth year vs the Mệnh palace: thuận lý when they match. */
  yearYang: z.boolean(), amDuongMenh: z.enum(['thuận lý', 'nghịch lý']),
  menhChu: z.string(), thanChu: z.string(),
  palaces: z.array(Palace).length(12),
  annual: z.object({
    year: z.number().int(), age: z.number().int(), canChi: z.string(), daiHanPalace: z.number().int(), tieuHanPalace: z.number().int(), thaiTuePalace: z.number().int(),
    /** Lưu Tứ Hóa of the year: which star takes each hóa, and its palace (branch index). */
    tuHoa: z.array(z.object({ hoa: z.string(), star: z.string(), palace: z.number().int() })),
    /** Lưu sao of the year (branch index of each). */
    stars: z.array(z.object({ key: z.string(), name: z.string(), palace: z.number().int() })),
  }).optional(),
  method: z.array(z.string()),
});
export type TuviResult = z.infer<typeof TuviResult>;

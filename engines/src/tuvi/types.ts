// The shape of the tuvi engine's input and result (types only).

/** With the defaults filled in (the first value of each). */
export interface FullTuviOptions {
  tuHoa: 'vietnam' | 'thienLuong';
  /** Thiên Khôi / Thiên Việt by year stem. 'verse': "Giáp Mậu Canh ngưu dương, Ất Kỷ thử hầu hương, Bính Đinh trư kê vị,
   *  Nhâm Quý thố xà tàng, Lục Tân phùng mã hổ" (most quoted; also iztro). 'thienLuong': lasotuvi's table, which swaps
   *  Khôi/Việt for Đinh, Mậu, Canh, Nhâm. 'canhTan': the other common verse, "Canh Tân phùng Mã Hổ" (tuvi.cohoc.net). */
  khoiViet: 'verse' | 'canhTan' | 'thienLuong';
  /** Thiên Giải: tháng Giêng ở Thân, đếm thuận. 'step' = one palace a month (most calculators, e.g. tuvi.cohoc.net);
   *  'thienLuong' = skipping a palace each month, as in Thiên Lương / lasotuvi. */
  thienGiai: 'step' | 'thienLuong';
  /** Leap month: 'same' = count as the month it repeats (lasotuvi); 'split15' = days 1–15 that month, 16+ the next. */
  leapMonth: 'same' | 'split15';
  /** Year for lưu niên (annual view). */
  forYear?: number | undefined;
}
export type TuviOptions = Partial<FullTuviOptions>;

export interface Star { key: string, id: number, name: string, element: string, kind: number, brightness: string | null }
export interface Palace {
  /** Ngũ hành and âm dương of the palace's earthly branch. */
  element: string, yang: boolean,
  /** Relation between the Bản mệnh element and this palace's element. */
  menhRelation: 'hoa' | 'menh_sinh_cung' | 'cung_sinh_menh' | 'menh_khac_cung' | 'cung_khac_menh',
  branch: number, branchName: string, name: string, isBody: boolean,
  /** Heavenly stem of the palace (Ngũ Hổ Độn from the year stem), e.g. "Bính" for Dần in a Giáp year. */
  stem: string,
  majorStars: Array<Star>, stars: Array<Star>, tuan: boolean, triet: boolean,
  /** Starting age (tuổi mụ) of the 10-year đại hạn in this palace. */
  daiHan: number,
  /** Year branch whose tiểu hạn falls in this palace. */
  tieuHan: string,
}
export interface TuviResult {
  lunar: { year: number, month: number, day: number, leap: boolean, monthUsed: number },
  yearCanChi: string, hour: string, gender: 'male' | 'female',
  menhPalace: number, thanPalace: number,
  cuc: { number: number, name: string, element: string },
  banMenh: { name: string, element: string },
  cucMenhRelation: string,
  /** Âm dương of the birth year vs the Mệnh palace: thuận lý when they match. */
  yearYang: boolean, amDuongMenh: 'thuận lý' | 'nghịch lý',
  menhChu: string, thanChu: string,
  palaces: Array<Palace>,
  annual?: {
    year: number, age: number, canChi: string, daiHanPalace: number, tieuHanPalace: number, thaiTuePalace: number,
    /** Lưu Tứ Hóa of the year: which star takes each hóa, and its palace (branch index). */
    tuHoa: Array<{ hoa: string, star: string, palace: number }>,
    /** Lưu sao of the year (branch index of each). */
    stars: Array<{ key: string, name: string, palace: number }>,
  },
  method: Array<string>,
}

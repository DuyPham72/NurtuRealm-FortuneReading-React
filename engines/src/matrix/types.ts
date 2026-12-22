// The shape of the matrix engine's input and result (types only).

/** Year 1800–2300; month and day as on the calendar. */
export interface MatrixInput { birth: { y: number; m: number; d: number } }

/** 1 to 22. */
type Energy = number;
export interface MatrixPoint { value: Energy, steps: string }

export interface MatrixResult {
  /** Main square: A left (day), B top (month), C right (year), D bottom, E centre. */
  A: MatrixPoint, B: MatrixPoint, C: MatrixPoint, D: MatrixPoint, E: MatrixPoint,
  /** Ancestral square (diagonals): F top-left = A+B, G top-right = B+C, H bottom-right = C+D, I bottom-left = D+A. */
  F: MatrixPoint, G: MatrixPoint, H: MatrixPoint, I: MatrixPoint,
  /** Karmic tail, from the bottom point inwards: D, D+(D+E), D+E (the bottom arm of the chart). */
  karmicTail: [MatrixPoint, MatrixPoint, MatrixPoint],
  /** Points on the four arms between a main point and E: x1 = X+E, x2 = X+x1, and a3/b3 = x1+E near the centre. */
  arms: { a1: MatrixPoint, a2: MatrixPoint, a3: MatrixPoint, b1: MatrixPoint, b2: MatrixPoint, b3: MatrixPoint, c1: MatrixPoint, c2: MatrixPoint, d1: MatrixPoint, d2: MatrixPoint },
  /** Ancestral (generation) lines: n = F+G+H+I; for each corner X, X1 = X+n (inner), X2 = X+X1 (outer). */
  ancestors: { n: MatrixPoint, F1: MatrixPoint, F2: MatrixPoint, G1: MatrixPoint, G2: MatrixPoint, H1: MatrixPoint, H2: MatrixPoint, I1: MatrixPoint, I2: MatrixPoint },
  /** The two points beside the centre: E+E and E+E+E. */
  nearCentre: [MatrixPoint, MatrixPoint],
  purposes: { sky: MatrixPoint, earth: MatrixPoint, personal: MatrixPoint, male: MatrixPoint, female: MatrixPoint, social: MatrixPoint, spiritual: MatrixPoint },
  /** Love line, from the karmic tail (D+E) to the heart point (C+E) + (D+E). */
  love: { past: MatrixPoint, present: MatrixPoint, future: MatrixPoint },
  /** Money line, from C inwards: C, C+E, C+(C+E); the heart point; and heart + (C+E). */
  money: { base: MatrixPoint, channel: MatrixPoint, flow: MatrixPoint, block: MatrixPoint, growth: MatrixPoint },
  /** Health table, crown to root: physics down the A arm then C, energy down the B arm then D, emotions = their sum. */
  health: {
    rows: Array<{ chakra: string, physics: Energy, energy: Energy, emotions: Energy }>,
    total: { physics: Energy, energy: Energy, emotions: Energy },
  },
  /** Age cycle: the octagon A F B G C H D I at ages 0, 10 … 70, each side halved three times (every 1¼ years to 78¾). */
  ageCycle: Array<{ age: number, value: Energy, major: boolean }>,
}

// The shape of the matrix engine's input and result. Zod runs in tests only (engines/src/schemas.test.ts);
// the app takes just the types from here, so zod never ships. Import it with `import type`.
import { z } from 'zod';

export const MatrixInput = z.object({
  birth: z.object({ y: z.number().int().min(1800).max(2300), m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
});
export type MatrixInput = z.input<typeof MatrixInput>;

const Energy = z.number().int().min(1).max(22);
const Point = z.object({ value: Energy, steps: z.string() });
export type MatrixPoint = z.infer<typeof Point>;

export const MatrixResult = z.object({
  /** Main square: A left (day), B top (month), C right (year), D bottom, E centre. */
  A: Point, B: Point, C: Point, D: Point, E: Point,
  /** Ancestral square (diagonals): F top-left = A+B, G top-right = B+C, H bottom-right = C+D, I bottom-left = D+A. */
  F: Point, G: Point, H: Point, I: Point,
  /** Karmic tail, from the bottom point inwards: D, D+(D+E), D+E (the bottom arm of the chart). */
  karmicTail: z.tuple([Point, Point, Point]),
  /** Points on the four arms between a main point and E: x1 = X+E, x2 = X+x1, and a3/b3 = x1+E near the centre. */
  arms: z.object({ a1: Point, a2: Point, a3: Point, b1: Point, b2: Point, b3: Point, c1: Point, c2: Point, d1: Point, d2: Point }),
  /** Ancestral (generation) lines: n = F+G+H+I; for each corner X, X1 = X+n (inner), X2 = X+X1 (outer). */
  ancestors: z.object({ n: Point, F1: Point, F2: Point, G1: Point, G2: Point, H1: Point, H2: Point, I1: Point, I2: Point }),
  /** The two points beside the centre: E+E and E+E+E. */
  nearCentre: z.tuple([Point, Point]),
  purposes: z.object({ sky: Point, earth: Point, personal: Point, male: Point, female: Point, social: Point, spiritual: Point }),
  /** Love line, from the karmic tail (D+E) to the heart point (C+E) + (D+E). */
  love: z.object({ past: Point, present: Point, future: Point }),
  /** Money line, from C inwards: C, C+E, C+(C+E); the heart point; and heart + (C+E). */
  money: z.object({ base: Point, channel: Point, flow: Point, block: Point, growth: Point }),
  /** Health table, crown to root: physics down the A arm then C, energy down the B arm then D, emotions = their sum. */
  health: z.object({
    rows: z.array(z.object({ chakra: z.string(), physics: Energy, energy: Energy, emotions: Energy })).length(7),
    total: z.object({ physics: Energy, energy: Energy, emotions: Energy }),
  }),
  /** Age cycle: the octagon A F B G C H D I at ages 0, 10 … 70, each side halved three times (every 1¼ years to 78¾). */
  ageCycle: z.array(z.object({ age: z.number(), value: Energy, major: z.boolean() })).length(64),
});
export type MatrixResult = z.infer<typeof MatrixResult>;

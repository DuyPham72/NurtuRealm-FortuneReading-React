import type { Theme, Label, SystemId } from './vocab.js';
export * from './vocab.js';

/** One text; coverage.test.ts checks the limits. */
export interface KbEntry {
  /** a–z, 0–9 and _ . : - only, like key. */
  id: string;
  system: SystemId;
  school: string;
  /** Lookup key, e.g. "tuvi.star.tu_vi.menh.mieu". A key ending in "._fallback" is a family fallback. */
  key: string;
  title: string;
  /** Up to 300 characters. */
  summary: string;
  /** Up to 2000 characters. */
  detail: string;
  tone: 'neutral' | 'supportive' | 'challenge';
  /** Up to 4. */
  labels: Label[];
  source: string;
  license_note: string;
  status: 'draft' | 'reviewed';
}

/** One reading shown to the user. Templates in title/summary/detail use {name} placeholders. */
export interface Reading {
  system: SystemId;
  requestedKey: string;
  entry: KbEntry;
  /** True when no specific entry exists and a family fallback was used. */
  fallback: boolean;
  themes: Theme[];
  /** Short context shown with the reading, e.g. "Mặt Trời ở Sư Tử" (Vietnamese; the app also matches on it). */
  context: string;
  /** The same context in English, where the rules give one. */
  contextEn?: string;
  title: string;
  summary: string;
  detail: string;
}

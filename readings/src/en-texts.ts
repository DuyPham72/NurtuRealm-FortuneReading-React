// The English texts by entry key. Apart from index.ts so that Vietnamese readers do not download them.
import numerology from '../data/en/numerology.json' with { type: 'json' };
import matrix from '../data/en/matrix.json' with { type: 'json' };
import bazi from '../data/en/bazi.json' with { type: 'json' };
import western from '../data/en/western.json' with { type: 'json' };
import tuvi from '../data/en/tuvi.json' with { type: 'json' };

/** The same title/summary/detail an entry has in Vietnamese. */
export type EnText = { title: string; summary: string; detail: string };
export const EN: Record<string, EnText> = { ...numerology, ...matrix, ...bazi, ...western, ...tuvi };

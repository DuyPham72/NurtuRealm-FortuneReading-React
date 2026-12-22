// The short table explanations exist for every item, in both languages, and keep the content rules.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NAYIN } from '../../../engines/src/bazi/ganzhi.js';

const load = async (lang: 'vi' | 'en') => {
  vi.resetModules();
  if (lang === 'en') { vi.stubGlobal('location', { search: '?lang=en', href: 'http://x/?lang=en' }); vi.stubGlobal('document', { documentElement: {} }); }
  return import('./explain');
};
afterEach(() => vi.unstubAllGlobals());

const BANNED = [/%/, /tử vong/i, /(?<!\p{L})chết(?!\p{L})/iu, /tai nạn/i, /ly hôn/i, /chia tay/i, /phá sản/i, /bùa/i, /bệnh/i, /chắc chắn sẽ/i, /\b(death|die|illness|disease|divorce|accident|bankrupt|will certainly)\b/i];

describe('table explanations', () => {
  it.each(['vi', 'en'] as const)('%s: complete and within the content rules', async (lang) => {
    const x = await load(lang);
    expect(x.CHAKRA_ABOUT).toHaveLength(8);
    expect(x.HOUSES).toHaveLength(12);
    expect(NAYIN.filter((n) => !x.NAYIN_ABOUT[n])).toEqual([]);
    const text = JSON.stringify(x);
    expect(BANNED.filter((r) => r.test(text)).map(String)).toEqual([]);
    if (lang === 'en') expect(JSON.stringify([x.CHAKRA_ABOUT, x.MATRIX_POINT_ABOUT, x.HOUSES, Object.values(x.ELEMENT_ABOUT), Object.values(x.RELATION_ABOUT)])).not.toMatch(/[ạảãắằấầẩậếềểệốồổộớờợứừựỳỹđ]/i);
  });
});

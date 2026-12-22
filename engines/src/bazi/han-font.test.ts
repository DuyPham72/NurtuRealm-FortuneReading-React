import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BRANCHES_HAN, STEMS_HAN } from './ganzhi.js';

it('the cut-down Chinese font (tools/data/build-han-font.py) covers every stem and branch', () => {
  const css = readFileSync(new URL('../../../web/src/fonts/han.css', import.meta.url), 'utf8');
  for (const c of [...STEMS_HAN, ...BRANCHES_HAN]) expect(css).toContain(`U+${c.codePointAt(0)!.toString(16).toUpperCase()}`);
});

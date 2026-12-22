// After `vite build`: write static HTML for the content pages so search engines get real text.
// Every page also gets the top bar, so the first paint is not an empty page and the text does not jump when the app starts.
// It also writes 404.html (Vercel shows it for unknown addresses) and sitemap.xml.
// Last, it writes the list of files the service worker keeps for offline use.
// The client app replaces this markup on load (no hydration needed: the pages are static prose).
import { createServer } from 'vite';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { MethodPage, ReliabilityPage, PrivacyPage } = await vite.ssrLoadModule('/src/pages/Pages.tsx');
  const { DrumMark } = await vite.ssrLoadModule('/src/charts/DrumMark.tsx');
  const h = createElement;
  const bar = renderToString(h('header', { className: 'topbar' }, h('div', { className: 'topbar-in' }, h('a', { className: 'brand', href: '/' }, h(DrumMark, { detail: 'small', className: 'brand-mark' }), h('span', { className: 'brand-name' }, 'NurtuRealm')))));
  const pages = [
    { path: 'phuong-phap', Page: MethodPage, title: 'Phương pháp — NurtuRealm', description: 'Cách NurtuRealm tính âm lịch Việt Nam, múi giờ lịch sử, bản đồ sao, Tử Vi, Bát Tự, thần số học và Ma Trận Định Mệnh; nguồn và giấy phép.' },
    { path: 'do-tin-cay', Page: ReliabilityPage, title: 'Về độ tin cậy — NurtuRealm', description: 'Nghiên cứu khoa học nói gì về chiêm tinh và các hệ thống bói toán, và vì sao NurtuRealm không đưa ra lời đoán đáng sợ.' },
    { path: 'quyen-rieng-tu', Page: PrivacyPage, title: 'Quyền riêng tư — NurtuRealm', description: 'NurtuRealm không thu thập thông tin sinh của bạn: những gì được lưu trên máy, cách xoá và cách liên hệ.' },
  ];
  for (const { path, Page, title, description } of pages) {
    const html = template
      .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${description}" />`)
      .replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${title}" />`)
      .replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${description}" />`)
      .replace('<div id="root"></div>', `<div id="root">${bar}${renderToString(h(Page))}</div>`);
    // <page>.html is served at /<page> by Vercel (cleanUrls) and by vite preview.
    writeFileSync(join(dist, `${path}.html`), html);
    console.log(`prerendered /${path}`);
  }
  writeFileSync(join(dist, 'index.html'), template.replace('<div id="root"></div>', `<div id="root">${bar}</div>`));

  // The 404 page has no app code: the app would show the form instead.
  const notFound = h('main', { className: 'page' }, h('article', { className: 'prose' },
    h('h1', null, 'Không tìm thấy trang này'),
    h('p', null, 'Địa chỉ có thể đã bị gõ nhầm hoặc trang đã được đổi chỗ.'),
    h('p', { lang: 'en' }, 'This page was not found. The address may be wrong, or the page may have moved.'),
    h('p', null, h('a', { className: 'btn primary', href: '/' }, 'Về trang chủ · Home'))));
  writeFileSync(join(dist, '404.html'), template
    .replace(/<title>.*?<\/title>/, '<title>Không tìm thấy trang — NurtuRealm</title>')
    .replace(/\s*<(script type="module"|link rel="modulepreload")[^>]*>(<\/script>)?/g, '')
    .replace('<div id="root"></div>', `<div id="root">${bar}${renderToString(notFound)}</div>`));

  const urls = ['', ...pages.map((p) => p.path)].map((p) => `  <url><loc>https://nurturealm.vercel.app/${p}</loc></url>`);
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
} finally {
  await vite.close();
}

// The licences of the bundled code, fonts and data go with every copy (site and apps).
copyFileSync(join(dist, '../../THIRD_PARTY_NOTICES.md'), join(dist, 'third-party-notices.txt'));

// Code, styles and the Vietnamese and basic Latin fonts; other files (the tarot picture, rare accents) are kept once seen.
const assets = readdirSync(join(dist, 'assets')).filter((f) => /\.(js|css)$/.test(f) || /^(han|be-vietnam-pro-(vietnamese|latin)-\d).*\.woff2$/.test(f)).map((f) => `/assets/${f}`);
const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
const version = createHash('sha256').update(assets.join() + readFileSync(join(dist, 'index.html'))).digest('hex').slice(0, 10);
const built = sw.replace("'laso-dev'", `'laso-${version}'`).replace('const ASSETS = [];', `const ASSETS = ${JSON.stringify(assets)};`);
if (!built.includes(version) || !built.includes(assets[0])) throw new Error('sw.js: placeholders not found');
writeFileSync(join(dist, 'sw.js'), built);
console.log(`service worker keeps ${assets.length} files`);

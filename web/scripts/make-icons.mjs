// Renders the favicon and app icons (the Ngọc Lũ drum mark in bronze on the shell colour). Dev-only.
// Usage: node web/scripts/make-icons.mjs   (Node 23.6+ for the .ts import)
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { drumMarkSvg } from '../src/charts/drum.ts';

const out = join(dirname(fileURLToPath(import.meta.url)), '../public');
const SHELL = '#4a3220', BRONZE = '#c8862e';

// favicon: the small mark on a round shell disc
writeFileSync(join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="100" fill="${SHELL}"/><g transform="translate(14 14) scale(.86)">${drumMarkSvg('small', BRONZE)}</g></svg>\n`);
console.log('wrote favicon.svg');

/** `pad` shrinks the drawing into the maskable safe zone (inner 80%). */
const svg = (pad, detail) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
  <rect width="200" height="200" fill="${SHELL}"/>
  <g transform="translate(${pad} ${pad}) scale(${(200 - 2 * pad) / 200})">${drumMarkSvg(detail, BRONZE)}</g></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad, detail] of [['icon-192.png', 192, 10, 'full'], ['icon-512.png', 512, 10, 'full'], ['icon-maskable-512.png', 512, 28, 'full'], ['apple-touch-icon.png', 180, 16, 'medium']]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg(pad, detail)}</body></html>`);
  await page.screenshot({ path: join(out, name), omitBackground: false });
  console.log('wrote', name);
}
// Link preview (Zalo, Facebook…): og:image in web/index.html
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<html><body style="margin:0;background:${SHELL};display:flex;align-items:center;gap:64px;padding:0 80px;box-sizing:border-box;height:630px;font-family:'Be Vietnam Pro','Segoe UI',sans-serif;color:#fbf3e6">
  <svg viewBox="0 0 200 200" width="400" height="400" style="flex:none">${drumMarkSvg('full', BRONZE)}</svg>
  <div><div style="font-size:88px;font-weight:700">NurtuRealm</div><div style="font-size:36px;line-height:1.45;margin-top:20px">Tử Vi · Bản đồ sao · Bát Tự<br>Thần số học · Ma Trận Định Mệnh</div><div style="font-size:28px;margin-top:28px;color:#e6c48f">Miễn phí, chạy ngay trên máy của bạn</div></div></body></html>`);
await page.screenshot({ path: join(out, 'og.png') });
console.log('wrote og.png');
// Android app (Capacitor) launcher icons: square and round legacy icons, plus the adaptive foreground
// (transparent, mark inside the 66/108 safe zone; the shell colour comes from ic_launcher_background).
const res = join(dirname(fileURLToPath(import.meta.url)), '../android/app/src/main/res');
const round = (detail) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
  <circle cx="100" cy="100" r="100" fill="${SHELL}"/><g transform="translate(16 16) scale(0.84)">${drumMarkSvg(detail, BRONZE)}</g></svg>`;
const fg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
  <g transform="translate(44 44) scale(0.56)">${drumMarkSvg('full', BRONZE)}</g></svg>`;
for (const [dir, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  for (const [name, size, html, transparent] of [['ic_launcher.png', s, svg(10, 'full'), false], ['ic_launcher_round.png', s, round('full'), true], ['ic_launcher_foreground.png', s * 2.25, fg, true]]) {
    await page.setViewportSize({ width: Math.round(size), height: Math.round(size) });
    await page.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
    await page.screenshot({ path: join(res, `mipmap-${dir}`, name), omitBackground: transparent });
  }
  console.log('wrote android mipmap-' + dir);
}
// iOS app (Capacitor): one opaque 1024 px icon (iOS rounds the corners itself) and the launch image.
const ios = join(dirname(fileURLToPath(import.meta.url)), '../ios/App/App/Assets.xcassets');
await page.setViewportSize({ width: 1024, height: 1024 });
await page.setContent(`<html><body style="margin:0">${svg(10, 'full')}</body></html>`);
await page.screenshot({ path: join(ios, 'AppIcon.appiconset/AppIcon-512@2x.png') });
await page.setViewportSize({ width: 2732, height: 2732 });
await page.setContent(`<html><body style="margin:0;background:#f7f1e8"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" width="2732" height="2732"><g transform="translate(1066 1066) scale(3)">${drumMarkSvg('full', BRONZE)}</g></svg></body></html>`);
for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) await page.screenshot({ path: join(ios, 'Splash.imageset', f) });
console.log('wrote ios icon and splash');
await browser.close();

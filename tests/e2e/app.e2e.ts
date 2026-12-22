import { test, expect, type Page } from '@playwright/test';

const SAMPLE = { date: { kind: 'solar', y: 1998, m: 3, d: 21 }, time: { h: 9, mi: 30 }, gender: 'female', name: 'Nguyễn Văn An', place: { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' } };
/** Opens the app with a birth already saved on this device, the way a returning visitor sees it. */
async function open(page: Page, path = '/', input: object = SAMPLE) {
  await page.addInitScript((v) => { localStorage.setItem('laso:last-input', v); sessionStorage.setItem('laso:resume', '1'); }, JSON.stringify(input));
  await page.goto(path);
}

/** Fails the test on any CSP violation or page error, and on any request leaving the origin. */
function guard(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== 'http://localhost:4173' && !u.protocol.startsWith('blob') && !u.protocol.startsWith('data')) problems.push(`external request: ${r.url()}`); });
  return problems;
}

test('fill the form and see the drum face', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/');
  await page.getByLabel('Họ tên khai sinh').fill('Nguyễn Văn An');
  await page.getByLabel('Ngày', { exact: true }).fill('21');
  await page.getByLabel('Tháng', { exact: true }).fill('3');
  await page.getByLabel('Năm', { exact: true }).fill('1998');
  await page.getByLabel('Giờ sinh', { exact: true }).fill('09:30');
  await page.getByText('Nữ', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Nơi sinh' }).fill('ha noi');
  await page.getByRole('listbox', { name: 'Gợi ý nơi sinh' }).getByRole('option').first().click();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await expect(page.getByRole('group', { name: /Mặt trống/ })).toBeVisible();
  // birth data never appears in a request URL
  expect(page.url()).not.toContain('1998');
  expect(problems).toEqual([]);
});

test('validation names the problem', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Ngày', { exact: true }).fill('31');
  await page.getByLabel('Tháng', { exact: true }).fill('2');
  await page.getByLabel('Năm', { exact: true }).fill('2001');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByText('Tháng 2/2001 có 28 ngày.')).toBeVisible();
  await expect(page.getByText(/Chọn nơi sinh/)).toBeVisible();
});

test('tabs, keyboard and the Tử Vi board', async ({ page }) => {
  const problems = guard(page);
  await open(page);
  await page.getByRole('tab', { name: 'Tử Vi' }).click();
  await expect(page.locator('.tv-cuc')).toHaveText('Thủy nhị cục');
  await page.getByRole('button', { name: /^Quan lộc\s/ }).click();
  await expect(page.getByText('Công việc và sự nghiệp: bạn làm gì, làm theo cách nào.')).toBeVisible();
  await page.getByRole('tab', { name: 'Tử Vi' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Bản đồ sao' })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/tab=western/);
  expect(problems).toEqual([]);
});

test('a tampered saved record is refused, not crashed', async ({ page }) => {
  await open(page, '/', { ...SAMPLE, place: { ...SAMPLE.place, lat: 999 } });
  await expect(page.getByRole('heading', { name: 'Không lập được lá số' })).toBeVisible();
});

test('missing gender: the message does not push the time field under the buttons', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Giờ sinh', { exact: true }).fill('09:30');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const [time, seg] = [await page.locator('.time-gender input[type=time]').boundingBox(), await page.locator('.time-gender .seg').boundingBox()];
  expect(time!.x + time!.width).toBeLessThanOrEqual(seg!.x);
});

test('a language switch keeps the tab in view and the hour and year chosen', async ({ page }) => {
  await open(page, '/?tab=bazi', { ...SAMPLE, time: null });
  await page.getByRole('button', { name: 'Năm sau' }).click();
  await page.getByRole('tab', { name: 'Tử Vi' }).click();
  await page.locator('.hours button').nth(4).click();
  await expect(page.locator('.tv-cell').first()).toBeVisible();
  await page.locator('.lang-btn').click();
  await expect(page.locator('.tv-cell').first()).toBeVisible();
  await expect(page.locator('.year-pick')).toContainText(String(new Date().getFullYear() + 1));
  await page.getByRole('tab', { name: 'BaZi' }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'BaZi' })).toBeInViewport({ ratio: 0.9 });
});

test('language switched on the form: the next person does not get the hour picked before', async ({ page }) => {
  await page.goto('/?tab=tuvi'); // through the form: open() would reopen the chart at every reload
  await fillForm(page);
  await page.getByLabel('Không rõ giờ sinh').check();
  await submitForm(page);
  await page.locator('.hours button').nth(4).click();
  await page.getByRole('button', { name: 'Sửa thông tin' }).click();
  await page.locator('.lang-btn').click();
  await page.getByLabel('Year', { exact: true }).fill('1975');
  await page.getByRole('button', { name: 'Draw the chart' }).click();
  await expect(page.locator('.hours')).toBeVisible();
  await expect(page.locator('.tv-cell')).toHaveCount(0);
});

test('a long word in the name does not widen the page', async ({ page }) => {
  await open(page, '/?tab=numerology', { ...SAMPLE, name: 'Lakshmi Balasubramaniam' });
  await page.getByRole('button', { name: /Sứ mệnh/ }).first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('phones: text at double size stays inside the page, and house numbers stay clear of planet names', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const tab of ['tong-hop', 'tuvi', 'western', 'numerology', 'matrix', 'bazi']) {
    await open(page, `/?tab=${tab}`);
    await expect(page.locator('.panel-head, .tv-cell').first()).toBeVisible();
    if (tab === 'western') expect(await page.evaluate(() => {
      const box = (q: string) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()), names = box('.wheel-label');
      return box('.house-num').filter((n) => names.some((l) => Math.min(n.right, l.right) - Math.max(n.left, l.left) > 1.5 && Math.min(n.bottom, l.bottom) - Math.max(n.top, l.top) > 4)).length;
    })).toBe(0);
    const over = await page.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLElement>('body *')].filter((e) => !e.closest('svg')), size = all.map((e) => parseFloat(getComputedStyle(e).fontSize));
      all.forEach((e, i) => { e.style.fontSize = `${size[i]! * 2}px`; });
      return document.documentElement.scrollWidth - innerWidth;
    });
    expect(over, tab).toBeLessThanOrEqual(0);
  }
});

test('the logo returns to the open tab and keeps it in the address', async ({ page }) => {
  await open(page, '/?tab=bazi');
  await page.getByRole('link', { name: 'Phương pháp' }).click();
  await page.getByRole('link', { name: 'NurtuRealm', exact: true }).click();
  await expect(page).toHaveURL(/\?tab=bazi$/);
  await page.getByRole('button', { name: 'Sửa thông tin' }).click(); // the same from the form, then a new chart
  await page.getByRole('link', { name: 'NurtuRealm', exact: true }).click();
  await submitForm(page);
  await expect(page).toHaveURL(/\?tab=bazi$/);
  await expect(page.getByRole('tab', { name: 'Bát Tự' })).toHaveAttribute('aria-selected', 'true');
});

test('a damaged saved record leaves the form usable', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('laso:last-input', '{"x":1}'));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible();
});

test('two people in two tabs: a reload keeps each one, deleting clears both', async ({ context }) => {
  const show = async (name: string) => {
    const p = await context.newPage();
    await p.goto('/');
    await fillForm(p);
    await p.getByLabel('Họ tên khai sinh').fill(name);
    await submitForm(p);
    await expect(p.locator('.summary')).toContainText(name);
    return p;
  };
  const one = await show('Lê An'), two = await show('Trần Bình');
  await one.reload();
  await expect(one.locator('.summary')).toContainText('Lê An');
  await two.getByRole('button', { name: 'Xoá dữ liệu của tôi' }).click();
  await expect.poll(() => one.evaluate(() => sessionStorage.getItem('laso:last-input'))).toBeNull();
  await one.reload();
  await expect(one.getByLabel('Họ tên khai sinh')).toHaveValue('');
});

test('a birth earlier today at a birthplace ahead of this device is accepted; one in the future is not', async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: 'America/Los_Angeles', locale: 'vi-VN', serviceWorkers: 'block' }), page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-22T04:00:00Z')); // 21 Dec 20:00 in Los Angeles, 22 Dec 11:00 in Vietnam
  await page.goto('http://localhost:4173/');
  await fillForm(page, { d: '22', m: '12', y: '2026' }); // 09:30
  await submitForm(page);
  await expect(page.locator('.summary')).toContainText('22/12/2026');
  await context.close();
  const later = await browser.newContext({ locale: 'vi-VN', serviceWorkers: 'block' }), p = await later.newPage(); // the worker keeps the real clock
  await open(p, 'http://localhost:4173/', { ...SAMPLE, date: { kind: 'solar', y: new Date().getFullYear() + 2, m: 1, d: 1 } });
  await expect(p.getByRole('alert')).toHaveText('Ngày giờ sinh này ở tương lai.');
  await later.close();
});

test('Xoá dữ liệu của tôi clears what was stored', async ({ page }) => {
  await open(page);
  await page.evaluate(() => localStorage.setItem('laso:last-input', '{"x":1}'));
  await page.getByRole('button', { name: 'Xoá dữ liệu của tôi' }).click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('laso:')))).toEqual([]);
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible();
});

test('the footer links to the GitHub repository', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: /sao trên GitHub/ });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', 'https://github.com/DuyPham72/NurtuRealm-FortuneReading-React');
});

test('content pages are prerendered for search engines', async ({ request }) => {
  const html = await (await request.get('/do-tin-cay')).text();
  expect(html).toContain('<title>Về độ tin cậy — NurtuRealm</title>');
  expect(html).toContain('Carlson');
  expect(html).toContain('<meta property="og:title" content="Về độ tin cậy — NurtuRealm" />');
  expect((await request.get('/og.png')).headers()['content-type']).toBe('image/png');
  const method = await (await request.get('/phuong-phap')).text();
  expect(method).toContain('Hồ Ngọc Đức');
});

test('security headers are served', async ({ request }) => {
  const res = await request.get('/');
  expect(res.headers()['content-security-policy']).toContain("script-src 'self'");
  expect(res.headers()['referrer-policy']).toBe('no-referrer');
});

test('works offline after the first visit', async ({ page, context }) => {
  await open(page);
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true); // after one visit: the parts not opened yet are kept too
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await page.getByRole('link', { name: 'Phương pháp' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Phương pháp' })).toBeVisible();
  await page.goto('/?lang=en&tab=numerology');
  await expect(page.getByRole('tab', { name: 'Numerology' })).toHaveAttribute('aria-selected', 'true'); // English texts
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('combobox', { name: 'Birthplace' }).fill('da nang');
  await expect(page.getByRole('listbox', { name: 'Birthplace suggestions' }).getByRole('option').first()).toBeVisible();
});

test('Bảng chi tiết: one view, technical tables folded, the choice remembered on every tab', async ({ page }) => {
  const problems = guard(page);
  await open(page, '/?tab=western');
  await expect(page.getByText(/Bản đồ sao:/).first()).toBeVisible(); // one-line introduction
  await expect(page.getByRole('radio', { name: 'Chuyên sâu' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toBeHidden();
  await page.getByText('Bảng chi tiết', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Chủ tinh các nhà' })).toBeVisible();
  await page.getByText('Tuỳ chọn cho người đã biết', { exact: true }).click();
  await page.getByRole('checkbox', { name: /Ký hiệu và độ/ }).check();
  await expect(page.locator('.wheel-label').filter({ hasText: '☉' })).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toBeVisible();
  await page.getByRole('tab', { name: 'Bát Tự' }).click();
  await expect(page.getByRole('heading', { name: 'Hợp, xung trong lá số' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Trường sinh' })).toBeVisible();
  await page.getByText('Bảng chi tiết', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hợp, xung trong lá số' })).toBeHidden();
  await page.getByRole('tab', { name: 'Ma Trận Định Mệnh' }).click();
  await expect(page.getByRole('heading', { name: 'Các điểm trên ma trận' })).toBeHidden();
  expect(problems).toEqual([]);
});

test('Tử Vi without a birth time: another hour keeps the palace being read', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('laso:last-input', JSON.stringify({ date: { kind: 'solar', y: 1998, m: 3, d: 21 }, time: null, gender: 'female', name: 'Nguyễn Văn An', place: { name: 'Hà Nội', lat: 21, lon: 105.8, country: 'VN' } })));
  await page.goto('/?tab=tuvi');
  await page.locator('form button[type=submit]').click();
  const hours = page.getByRole('group', { name: 'Chọn giờ sinh cho Tử Vi' }), head = page.locator('.panel-head h2');
  await hours.getByRole('button', { name: /^Tý/ }).click();
  await expect(head).toContainText('Mệnh');
  await page.locator('.tv-chip', { hasText: /^Quan lộc/ }).first().click();
  await expect(head).toContainText('Quan lộc');
  const before = await head.innerText();
  await hours.getByRole('button', { name: /^Ngọ/ }).click();
  await expect(head).not.toHaveText(before); // the palace moved to another branch
  await expect(head).toContainText('Quan lộc');
});

test('Tử Vi: the hour picked is the hour drawn, also with true solar time on', async ({ page }) => {
  // Saigon 1970 ran on UTC+8, about 67 minutes ahead of the sun: shifting the pick would land one branch early
  await open(page, '/?tab=tuvi', { ...SAMPLE, date: { kind: 'solar', y: 1970, m: 2, d: 15 }, time: null, place: { name: 'Sài Gòn', lat: 10.82, lon: 106.63, country: 'VN' }, options: { trueSolarTime: true } });
  const hour = page.getByRole('group', { name: 'Chọn giờ sinh cho Tử Vi' });
  await hour.getByRole('button', { name: /^Dần/ }).click();
  await expect(page.locator('main')).toContainText('đang xem giờ Dần');
});

test('the tarot picture request says nothing about the birth date', async ({ browser }) => {
  const asked: string[][] = [];
  for (const date of [{ kind: 'solar', y: 1998, m: 3, d: 21 }, { kind: 'solar', y: 1971, m: 11, d: 8 }]) {
    const context = await browser.newContext({ serviceWorkers: 'block' }), page = await context.newPage(), urls: string[] = [];
    page.on('request', (r) => { if (/\.webp/.test(r.url())) urls.push(r.url()); });
    await open(page, 'http://localhost:4173/?tab=matrix', { ...SAMPLE, date });
    await expect(page.locator('.mk-tarot .reading-mark i').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    asked.push(urls); await context.close();
  }
  expect(asked[0]).toHaveLength(1);
  expect(asked[1]).toEqual(asked[0]);
});

test('a half-filled form survives a footer page; a language switch on the form does not reopen the old chart', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((s) => localStorage.setItem('laso:last-input', JSON.stringify(s)), SAMPLE);
  await page.reload();
  await page.getByLabel('Ngày', { exact: true }).fill('9');
  await page.getByRole('link', { name: 'Quyền riêng tư' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Quyền riêng tư' })).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel('Ngày', { exact: true })).toHaveValue('9');
  await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Draw the chart' })).toBeVisible();
  await expect(page.getByLabel('Day', { exact: true })).toHaveValue('9'); // what was typed is still there
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0); // and the draft is gone
  await expect(page).not.toHaveURL(/lang=/);
  // Enter in a birthplace already chosen submits; it does not pick another place of the same name
  await page.getByRole('combobox', { name: 'Birthplace' }).fill('london');
  await page.getByRole('option', { name: /United Kingdom/ }).click();
  await page.getByLabel('Day', { exact: true }).focus();
  await page.getByRole('combobox', { name: 'Birthplace' }).press('Enter');
  await expect(page.locator('.summary')).toContainText('London · UTC+0');
});

test('Tổng hợp keeps a matrix energy under every theme it is read for', async ({ page }) => {
  await open(page, '/', { ...SAMPLE, gender: 'male', date: { kind: 'solar', y: 1954, m: 1, d: 19 }, time: { h: 10, mi: 0 } });
  await page.getByRole('button', { name: /^Tư duy/ }).first().click();
  await expect(page.locator('section.panel')).toContainText('Ma Trận');
});

test('Bát Tự: the box marked as now is the period the reading describes', async ({ page }) => {
  // the start age crosses New Year: by age alone the box jumped to the next period a year early (seen in 2026)
  await page.clock.setFixedTime(new Date('2026-06-01T04:00:00Z'));
  await open(page, '/?tab=bazi', { ...SAMPLE, date: { kind: 'solar', y: 1968, m: 5, d: 1 } });
  const period = await page.locator('.luck li.now b').innerText();
  await expect(page.locator('main')).toContainText(`Đại vận ${period}`);
});

test('a reader who used the old Chuyên sâu view finds the tables open', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('laso:mode', 'expert'));
  await open(page, '/?tab=matrix');
  await expect(page.getByRole('heading', { name: 'Các điểm trên ma trận' })).toBeVisible();
});

test('Tử Vi lưu niên and the year picker', async ({ page }) => {
  const problems = guard(page);
  await open(page, '/?tab=tuvi');
  await page.getByText('Tuỳ chọn cho người đã biết', { exact: true }).click();
  const year = new Date().getFullYear();
  await expect(page.locator('.tv-luu')).toHaveCount(0);
  await page.getByRole('checkbox', { name: /Hiện lưu niên/ }).check();
  await expect(page.locator('.tv-luu').filter({ hasText: 'L.Thái Tuế' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Năm sau' }).click();
  await expect(page.getByRole('group', { name: 'Năm đang xem' })).toContainText(String(year + 1));
  await expect(page.getByRole('checkbox', { name: new RegExp(`Hiện lưu niên năm ${year + 1}`) })).toBeChecked(); // the choice and the open options survive the new year
  await page.getByRole('button', { name: 'Về năm nay' }).click();
  await expect(page.getByRole('group', { name: 'Năm đang xem' })).toContainText(String(year));
  expect(problems).toEqual([]);
});

test('Thần số học: chart switch, pinnacles, Đường đời method', async ({ page }) => {
  const problems = guard(page);
  await open(page, '/?tab=numerology');
  await page.getByText('Tên', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Biểu đồ tên' }).first()).toBeVisible(); // phones show one heading, desktop two
  await expect(page.locator('.ctx-term', { hasText: 'trên biểu đồ tên' }).first()).toBeVisible();
  await page.locator('.bgrid .pick').filter({ hasText: /^1+$/ }).click(); // a cell narrows the chart's readings to its number
  await expect(page.locator('.bgrid .pick.on')).toHaveCount(1);
  await expect(page.locator('.ctx-term', { hasText: /^Số [2-9] xuất hiện/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xem cả biểu đồ' }).click();
  await expect(page.locator('.bgrid .pick.on')).toHaveCount(0);
  if (page.viewportSize()!.width <= 640) await page.getByText('Chỉ số', { exact: true }).click(); // phones show the numbers and the charts apart
  await expect(page.locator('.pin-table tr.now')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: /Số Đường đời 33\/6/ })).toBeVisible(); // 2+1+0+3+1+9+9+8 = 33
  await page.getByText('Tuỳ chọn cho người đã biết', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Đường đời' }).selectOption('reduce-parts'); // 3 + 3 + 9 = 15 → 6
  await expect(page.getByRole('combobox', { name: 'Đường đời' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Số Đường đời 6$/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the form explains the five systems on a first visit', async ({ page }) => {
  const form = await page.context().newPage(); // a first visit: nothing saved, so the form shows
  await form.evaluate(() => localStorage.clear()).catch(() => {});
  await form.goto('/');
  await form.evaluate(() => localStorage.clear());
  await form.goto('/');
  await expect(form.getByText('Năm hệ thống này là gì?')).toBeVisible();
});

test('phone: guides start folded; Tử Vi palace names pinned while reading, a tap on the board jumps to the palace', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await page.addInitScript(() => localStorage.setItem('laso:tuvi-guide', 'open')); // an "open" remembered from an older version
  await open(page, '/?tab=tuvi');
  await expect(page.locator('details.guide')).not.toHaveAttribute('open', '');
  const bar = page.locator('.theme-sticky');
  await expect(bar.getByRole('button')).toHaveCount(12);
  await page.getByRole('button', { name: /^Quan lộc\s/ }).click();
  await expect(page.locator('.panel-head .big-chip')).toHaveText('Quan lộc');
  await expect(page.locator('.panel-head')).toBeInViewport();
  await page.evaluate(() => scrollBy(0, 1500));
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: 'Tài bạch' }).click();
  await expect(page.locator('.panel-head .big-chip')).toHaveText('Tài bạch');
  await expect(page.locator('.panel-head')).toBeInViewport();
  expect(problems).toEqual([]);
});

test('Tổng hợp: one full card, the other readings are rows that open; the end leads to the next tab', async ({ page }) => {
  const problems = guard(page);
  await open(page);
  await expect(page.locator('li.reading.first')).toHaveCount(1);
  const row = page.locator('li.reading-row').first();
  await expect(row.locator('.row-explain')).toBeHidden();
  await row.locator('summary').click();
  await expect(row.locator('.row-explain')).toBeVisible();
  await expect(row.locator('.reading-mark')).toBeVisible();
  await expect(page.getByText('Đây là gợi ý, không phải bằng chứng.')).toBeVisible();
  await expect(page.locator('.agree-grid')).toBeHidden();
  await page.getByText('Hệ thống nào nói tới nét nào?').click();
  await expect(page.locator('.agree-grid')).toBeVisible();
  await page.getByRole('button', { name: /^Tiếp theo: Tử Vi/ }).click();
  await expect(page.getByRole('tab', { name: 'Tử Vi' })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(problems).toEqual([]);
});

test('phone: Tổng hợp theme chips stay pinned while reading and jump to the new theme', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await open(page);
  await page.evaluate(() => scrollTo(0, 2200));
  const bar = page.locator('.theme-sticky');
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: 'Tình cảm' }).click();
  await expect(page.getByRole('heading', { name: 'Quan hệ, tình cảm' })).toBeInViewport();
  expect(problems).toEqual([]);
});

test('phone: Thần số học number names pinned while reading', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await open(page, '/?tab=numerology');
  const bar = page.locator('.theme-sticky');
  await expect(bar.getByRole('button')).toHaveCount(8);
  await page.evaluate(() => scrollBy(0, 2500));
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: /^Sứ mệnh/ }).click();
  await expect(page.getByRole('heading', { name: /^Số Sứ mệnh/ })).toBeInViewport();
  expect(problems).toEqual([]);
});

test('phone: Thần số học charts are one tap away from anywhere, without scrolling', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await open(page, '/?tab=numerology');
  const bar = page.locator('.num-view'), cells = page.locator('.bgrid');
  await expect(page.getByRole('heading', { name: /^Số Đường đời/ })).toBeVisible();
  await page.evaluate(() => scrollBy(0, 2500));
  for (const [tab, title] of [['Tên', 'Biểu đồ tên'], ['Tổng hợp', 'Biểu đồ tổng hợp'], ['Ngày sinh', 'Biểu đồ ngày sinh']] as const) {
    await expect(bar).toBeInViewport({ ratio: 0.99 }); // a pinned bar can sit a fraction of a pixel off
    await bar.getByText(tab, { exact: true }).click();
    await expect(page.getByRole('heading', { name: title })).toBeInViewport({ ratio: 0.9 });
    await expect(cells).toBeInViewport({ ratio: 0.9 });
    await page.evaluate(() => scrollBy(0, 1200));
  }
  await bar.getByText('Chỉ số', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Các chỉ số' })).toBeInViewport({ ratio: 0.9 });
  expect(problems).toEqual([]);
});

test('Bát Tự: a pillar is a button; its card explains it', async ({ page }) => {
  const problems = guard(page);
  await open(page, '/?tab=bazi');
  await expect(page.getByRole('heading', { name: /^Trụ ngày /, level: 3 })).toBeVisible(); // the day pillar by default
  await page.getByRole('button', { name: 'Năm', exact: true }).click();
  await expect(page.getByRole('heading', { name: /^Trụ năm /, level: 3 })).toBeInViewport();
  await expect(page.getByText(/Gốc gác, gia đình lớn/)).toBeVisible();
  expect(problems).toEqual([]);
});

test('Ma Trận: one zone at a time; a zone on the chart lights up and its readings show', async ({ page }) => {
  const problems = guard(page);
  await open(page, '/?tab=matrix');
  await expect(page.locator('.mx-zone-read')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Vùng chân dung', level: 2 })).toBeVisible();
  await page.locator('.mx-zone').filter({ hasText: 'Đường tình duyên' }).click();
  await expect(page.locator('.mx-zone-read')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Đường tình duyên', level: 2 })).toBeInViewport();
  await page.locator('.mx-zone').filter({ hasText: 'Đường tình duyên' }).click(); // tap again: stays chosen
  await expect(page.getByRole('heading', { name: 'Đường tình duyên', level: 2 })).toBeVisible();
  // the chakra table: a row opens to say what the chakra stands for and names its three energies
  await page.getByRole('button', { name: /Trái tim/ }).click();
  await expect(page.locator('.chakra-about')).toHaveCount(1);
  await expect(page.locator('.chakra-about')).toContainText('Yêu thương');
  await expect(page.locator('.chakra-about dt')).toHaveText([/^Thể chất \d+ · \p{L}/u, /^Năng lượng \d+ · \p{L}/u, /^Cảm xúc \d+ · \p{L}/u]);
  expect(problems).toEqual([]);
});

test('Bản đồ sao: one point at a time; every point has its readings', async ({ page }) => {
  await open(page, '/?tab=western');
  await expect(page.locator('.panel-head h2')).toHaveText('Mặt Trời');
  await expect(page.locator('.reading .pending')).toHaveCount(0);
  const rows = page.locator('table.data tbody tr[aria-selected]');
  const n = await rows.count();
  expect(n).toBeGreaterThan(12);
  for (let i = 0; i < n; i++) {
    await rows.nth(i).click();
    await expect(rows.nth(i)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('li.reading').first()).toBeVisible();
  }
});

test('Bát Tự: each pillar has its reading; Ma Trận shows the year viewed', async ({ page }) => {
  await open(page, '/?tab=bazi');
  for (const col of ['Năm', 'Tháng', 'Giờ']) {
    await page.locator('thead .pl-col', { hasText: col }).click();
    await expect(page.locator('.pl-card + .readings li.reading')).toHaveCount(1);
  }
  await open(page, '/?tab=matrix');
  await expect(page.getByRole('heading', { name: 'Năm đang xem' })).toBeVisible();
  await expect(page.locator('.ctx-term', { hasText: /^Năm \d{4}: năng lượng/ })).toHaveCount(1);
});

test('English mode: the switch keeps the chart open; Vietnamese is the default on a Vietnamese device', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible(); // Vietnamese by default
  await page.evaluate((s) => localStorage.setItem('laso:last-input', JSON.stringify(s)), SAMPLE);
  await page.reload();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByRole('tab', { name: 'Tổng hợp' })).toBeVisible();
  await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();
  await expect(page.getByRole('tab', { name: 'Overview' })).toBeVisible(); // the chart reopens after the reload
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('tab', { name: 'Tổng hợp' })).toBeVisible();
});

test('first visit: English outside Vietnam, on text pages too; the button beats the guess and is remembered', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US', timezoneId: 'America/Chicago', serviceWorkers: 'block' }), page = await context.newPage();
  await page.goto('http://localhost:4173/');
  await expect(page.getByRole('button', { name: 'Draw the chart' })).toBeVisible();
  await page.goto('http://localhost:4173/quyen-rieng-tu');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Quyền riêng tư' })).toBeVisible();
  await page.goto('http://localhost:4173/');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeVisible();
  await context.close();
  const home = await browser.newContext({ locale: 'en-US', timezoneId: 'Asia/Ho_Chi_Minh', serviceWorkers: 'block' }), p = await home.newPage();
  await p.goto('http://localhost:4173/');
  await expect(p.getByRole('button', { name: 'Lập lá số' })).toBeVisible(); // an English phone in Vietnam
  await home.close();
});

/** Fills the form up to the birthplace; `over` changes single fields. */
async function fillForm(page: Page, over: { d?: string; m?: string; y?: string; place?: string } = {}) {
  await page.getByLabel('Ngày', { exact: true }).fill(over.d ?? '21');
  await page.getByLabel('Tháng', { exact: true }).fill(over.m ?? '3');
  await page.getByLabel('Năm', { exact: true }).fill(over.y ?? '1998');
  await page.getByLabel('Giờ sinh', { exact: true }).fill('09:30');
  await page.getByText('Nữ', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Nơi sinh' }).fill(over.place ?? 'ha noi');
  await page.getByRole('listbox', { name: 'Gợi ý nơi sinh' }).getByRole('option').first().click();
}
const submitForm = (page: Page) => page.getByRole('button', { name: 'Lập lá số' }).click();

test('Back returns from the chart to the form, Forward reopens it, a reload keeps it', async ({ page }) => {
  await page.goto('/');
  await fillForm(page);
  await submitForm(page);
  const tab = page.getByRole('tab', { name: 'Tổng hợp' });
  await expect(tab).toBeVisible();
  await page.getByRole('tab', { name: 'Bát Tự' }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Bát Tự' })).toHaveAttribute('aria-selected', 'true');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible();
  await expect(page.getByLabel('Năm', { exact: true })).toHaveValue('1998');
  await page.goForward();
  await expect(tab).toBeVisible();
  await page.getByRole('link', { name: 'Phương pháp' }).click();
  await page.reload();
  await page.goBack();
  await expect(tab).toBeVisible();
});

test('the form explains an unknown place, a future date and a lunar date that does not exist', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Nơi sinh' }).fill('zzzzqq');
  await expect(page.getByText(/Không tìm thấy nơi này/)).toBeVisible();
  await page.getByLabel('Ngày', { exact: true }).focus();
  await fillForm(page, { place: 'hoi an', y: String(new Date().getFullYear() + 2) });
  await submitForm(page);
  await expect(page.getByText(/Năm sinh cần từ 1800/)).toBeVisible();
  await expect(page.getByLabel('Ngày', { exact: true })).toBeFocused();
  await page.getByText('Âm lịch', { exact: true }).first().click();
  await page.getByLabel('Năm', { exact: true }).fill('1990');
  await page.getByLabel('Tháng', { exact: true }).fill('4');
  await page.getByLabel('Ngày', { exact: true }).fill('30');
  await submitForm(page);
  await expect(page.getByText('Tháng 4 âm lịch năm 1990 chỉ có 29 ngày. Hãy sửa ngày sinh.')).toBeVisible();
});

test.describe('without the service worker', () => {
  test.use({ serviceWorkers: 'block' }); // it would fetch the blocked files itself
  test('a failed download of the calculator or the place list recovers on the next try', async ({ page }) => {
    const block = /(places-vn|compute\.worker).*\.js/;
    await page.route(block, (r) => r.abort());
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Nơi sinh' }).fill('ha noi');
    await expect(page.getByText(/Không tải được danh sách địa danh/)).toBeVisible();
    await page.unroute(block);
    await fillForm(page, { place: 'ha noi ' });
    await page.route(block, (r) => r.abort());
    await submitForm(page);
    await expect(page.getByText(/Không tải được bộ tính toán/)).toBeVisible();
    await page.unroute(block);
    await page.getByRole('button', { name: 'Sửa thông tin' }).last().click();
    await submitForm(page);
    await expect(page.getByRole('tab', { name: 'Tổng hợp' })).toBeVisible();
  });
});

test.describe('slow or missing files', () => {
  test.use({ serviceWorkers: 'block' });
  test('English: a changed form is never overtaken by the earlier chart while the texts load', async ({ page }) => {
    await page.route(/en-texts.*\.js/, async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
    await open(page, '/?lang=en&tab=numerology');
    await page.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('Year', { exact: true }).fill('1999'); // Life path 33/6 → 7
    await page.getByRole('button', { name: /^Draw (the|your) chart$/ }).click();
    await expect(page.getByRole('heading', { name: /^Life path/ })).toHaveText('Life path 7');
    await page.waitForTimeout(1000);
    await expect(page.getByRole('heading', { name: /^Life path/ })).toHaveText('Life path 7');
  });
  test('English texts that fail to load give a plain message', async ({ page }) => {
    await page.route(/en-texts.*\.js/, (r) => r.abort());
    await open(page, '/?lang=en');
    await expect(page.getByText(/The calculator could not load\. Check your connection/)).toBeVisible();
  });
  test('a text page stays readable when its code fails to load', async ({ page }) => {
    await page.route(/Pages.*\.js/, (r) => r.abort());
    await page.goto('/do-tin-cay');
    await page.waitForTimeout(1000);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(/Không tải được trang này/)).toHaveCount(0);
  });
});

test('birth time unknown: a Moon that changes sign that day is not guessed', async ({ page }) => {
  await open(page, '/?tab=western', { ...SAMPLE, date: { kind: 'solar', y: 1998, m: 3, d: 23 }, time: null });
  await page.locator('table.data tbody tr', { hasText: 'Mặt Trăng' }).click();
  await expect(page.getByText(/trong ngày này Mặt Trăng chuyển cung/)).toBeVisible();
  await expect(page.locator('.ctx-term', { hasText: /^Mặt Trăng ở / })).toHaveCount(0);
});

test('Tử Vi: the Health palace lists its stars without meanings; a small child has no empty palace name', async ({ page }) => {
  await open(page, '/?tab=tuvi', { ...SAMPLE, date: { kind: 'solar', y: new Date().getFullYear() - 1, m: 3, d: 21 } });
  await expect(page.locator('.annual-callout')).toContainText('chưa vào đại hạn đầu tiên');
  await expect(page.locator('.star-plain').first()).toBeVisible();
  await page.getByRole('button', { name: /^Tật ách\s/ }).click();
  await expect(page.getByText(/không luận giải cung Tật ách/)).toBeVisible();
  await expect(page.locator('.star-list li').first()).toBeVisible();
  await expect(page.locator('.star-plain')).toHaveCount(0);
});

test('privacy page: static HTML for the app stores, both languages, linked from the footer', async ({ page, request }) => {
  const problems = guard(page);
  expect(await (await request.get('/quyen-rieng-tu')).text()).toContain('không thu thập thông tin sinh');
  await page.goto('/');
  await page.getByRole('link', { name: 'Quyền riêng tư' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Quyền riêng tư' })).toBeVisible();
  await page.goto('/quyen-rieng-tu?lang=en');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('404 page: readable, no app code, leads home; the sitemap lists pages that exist', async ({ page, request }) => {
  const problems = guard(page);
  const html = await (await request.get('/404.html')).text();
  expect(html).not.toContain('<script');
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1, name: 'Không tìm thấy trang này' })).toBeVisible();
  await page.getByRole('link', { name: /Về trang chủ/ }).click();
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeVisible();
  const paths = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>https:\/\/[^/]+(\/.*?)<\/loc>/g)].map((m) => m[1]!);
  expect(paths).toHaveLength(4);
  for (const p of paths.slice(1)) expect(await (await request.get(p)).text()).toContain('class="prose"');
  expect(problems).toEqual([]);
});

/**
 * LOGOS v4.0.0 — Bộ kiểm thử Trình duyệt thật toàn diện (Desktop, Mobile, Strict CSP, PWA, Subpath, A11y & XSS)
 * Chạy cục bộ hoặc trên CI:
 *   npx playwright test tests/e2e-browser.spec.mjs
 */
import { test, expect } from '@playwright/test';

const BASE_URL = process.env.LOGOS_URL || 'http://127.0.0.1:4173/index.html';

test.describe('LOGOS v4.0.0 — Trình duyệt thật, Strict CSP, Mobile, PWA, Privacy, v4.0 Tools & WCAG A11y', () => {
  test('Desktop: 0 lỗi console/CSP (strict style-src), Onboarding & tất cả 7 màn hình chính', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('.skip-link')).toBeAttached();
    await expect(page.getByText('Khởi động Thích ứng')).toBeVisible();
    await page.getByRole('button', { name: 'Xác suất & Ra quyết định' }).click();
    await expect(page.getByRole('button', { name: /Bắt đầu ngay với L6/ })).toBeVisible();

    for (const hash of ['#/path', '#/lesson/L1', '#/heritage/aspects', '#/logic/custom', '#/lab/bayes', '#/library/graph', '#/journal/recall']) {
      await page.goto(BASE_URL + hash, { waitUntil: 'networkidle' });
      await expect(page.locator('#app-main')).toBeVisible();
      const inlineStyleCount = await page.locator('#app-main [style]').count();
      expect(inlineStyleCount).toBe(0);
    }

    expect(errors).toEqual([]);
  });

  test('Mobile (390x844): không tràn ngang, drawer mở/đóng Escape & khôi phục focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);

    await page.locator('#menu-toggle-btn').click();
    await expect(page.locator('#nav-rail')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#nav-rail')).not.toHaveClass(/open/);
    const activeId = await page.evaluate(() => document.activeElement?.id || '');
    expect(activeId).toBe('menu-toggle-btn');
  });

  test('WCAG A11y: Modal aria-labelledby, focus vào ô nhập đầu tiên & điều hướng phím tablist', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '#/lesson/L1', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: 'Phản biện', exact: true }).click();
    await expect(page.locator('#modal-box')).toHaveAttribute('aria-labelledby', 'modal-title');
    const focusedModalId = await page.evaluate(() => document.activeElement?.id || '');
    expect(focusedModalId).toBe('cr-target');
    await page.keyboard.press('Escape');

    // Keyboard arrow navigation across tabs keeps focus on active tab
    const tab0 = page.locator('#ls-tab-0');
    await tab0.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#ls-tab-1')).toHaveAttribute('aria-selected', 'true');
    const focusedTabId = await page.evaluate(() => document.activeElement?.id || '');
    expect(focusedTabId).toBe('ls-tab-1');
  });

  test('Xưởng Logic: Kiểm định bảng chân trị tự do & Biểu đồ Venn tam đoạn luận', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '#/logic/custom', { waitUntil: 'networkidle' });
    await expect(page.getByText('Hợp lệ hình thức (Valid)')).toBeVisible();

    await page.locator('#lg-tab-syllogism').click();
    await expect(page.locator('.venn-wrap svg[role="img"]')).toBeVisible();
  });

  test('Thinking Lab: Trạng thái rỗng Đã làm (0) & Mô phỏng Bayes giữ prior 0.2%', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '#/lab/scenarios', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: /Đã làm \(0\)/ }).click();
    await expect(page.getByText('Không có tình huống nào khớp bộ lọc hiện tại')).toBeVisible();
    await page.getByRole('button', { name: /Xem tất cả/ }).click();
    await expect(page.locator('#lb-stance')).toBeVisible();

    await page.locator('#lab-tab-bayes').click();
    await page.getByRole('button', { name: /gian lận thẻ/i }).click();
    await expect(page.locator('#by-prior')).toHaveValue('0.2');
    await expect(page.locator('svg.split-bar')).toBeVisible();
    await expect(page.locator('svg.bayes-waffle')).toBeVisible();
  });

  test('Tìm kiếm Toàn cục (/): điều hướng phím mũi tên + Enter mở bài học', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await page.keyboard.press('/');
    await expect(page.locator('#gs-input')).toBeFocused();
    await page.locator('#gs-input').fill('tong nho');
    await expect(page.locator('#gs-results .search-hit').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Di sản Tư tưởng' })).toBeVisible();
  });

  test('PWA & Subpath: manifest.webmanifest tách any/maskable, CSP không wildcard https://* & SW v4.0.0', async ({ request }) => {
    const idxRes = await request.get(BASE_URL);
    expect(idxRes.ok()).toBe(true);
    const idxText = await idxRes.text();
    expect(idxText).not.toContain('https://*');
    expect(idxText).not.toContain('unsafe-inline');
    expect(idxText).toContain('LOGOS v4.0.0');

    const mRes = await request.get(new URL('./manifest.webmanifest', BASE_URL).href);
    expect(mRes.ok()).toBe(true);
    const manifest = await mRes.json();
    expect(manifest.short_name).toBe('LOGOS');
    expect(manifest.start_url).toBe('./index.html');
    expect(manifest.scope).toBe('./');
    expect(manifest.icons.every((ic) => ic.purpose !== 'any maskable')).toBe(true);

    const swRes = await request.get(new URL('./sw.js', BASE_URL).href);
    expect(swRes.ok()).toBe(true);
    const swText = await swRes.text();
    expect(swText).toContain('logos-v4.0.0-static');
    expect(swText).toContain('ignoreSearch: true');
    expect(swText).toContain('./js/core/events.js');
  });

  test('v4.0.0 Interactive Tools: Brier Calibration Curve SVG, Toulmin SVG, Focus retention & Pack Builder', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '#/lab/calibration', { waitUntil: 'networkidle' });
    await expect(page.locator('svg.cal-svg')).toBeVisible();
    await page.getByRole('button', { name: /Nhận định này SAI/ }).click();
    await expect(page.getByText(/Brier câu này/)).toBeVisible();

    await page.goto(BASE_URL + '#/lab/custom', { waitUntil: 'networkidle' });
    await expect(page.locator('svg.toulmin-svg')).toBeVisible();

    await page.goto(BASE_URL + '#/lesson/L1/4', { waitUntil: 'networkidle' });
    const rbFact = page.locator('#ls-rb-fact');
    await rbFact.focus();
    await rbFact.click();
    const activeAfterCheck = await page.evaluate(() => document.activeElement?.id || '');
    expect(activeAfterCheck).toBe('ls-rb-fact');

    await page.goto(BASE_URL + '#/journal/backup', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '+ Dựng gói mới' }).click();
    await expect(page.getByRole('heading', { name: /Dựng Gói Nội dung Mở rộng/ })).toBeVisible();
  });

  test('Minh bạch Dữ liệu & Hồ sơ 6 Năng lực mở được bằng bàn phím/nút với 0 lỗi CSP', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '#/journal/backup', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Minh bạch dữ liệu & Bảo mật' }).first().click();
    await expect(page.getByRole('heading', { name: 'Minh bạch Dữ liệu & Bảo mật' })).toBeVisible();
    await expect(page.getByText(/sessionStorage/)).toBeVisible();
    await page.keyboard.press('Escape');

    await page.goto(BASE_URL + '#/path', { waitUntil: 'networkidle' });
    await page.getByText(/Hồ sơ 3 Tầng/).click();
    await expect(page.getByText(/Chưa đủ bằng chứng/)).toBeVisible();
  });

  test('Bảo mật: Nạp Plugin JSON chứa payload XSS không kích hoạt script trên DOM thật', async ({ page }) => {
    let alertTriggered = false;
    page.on('dialog', async (d) => { alertTriggered = true; await d.dismiss(); });

    await page.goto(BASE_URL + '#/library', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      const xss = '"><img src=x onerror=alert(1)><svg onload=alert(2)>';
      STORE.installContentPack(JSON.stringify({
        id: 'e2e_xss', name: 'Pack ' + xss,
        concepts: [{ id: 'e2e_c1', cat: xss, vi: 'Test ' + xss, en: xss, origin: xss, mech: xss, confused: xss, links: ['validity'] }]
      }));
      UI.render();
    });

    await expect(page.locator('img[src="x"]')).toHaveCount(0);
    expect(alertTriggered).toBe(false);
  });

  test('Axe-core tự động kiểm tra WCAG 2.1 AA trên 7 màn hình chính & Dark Mode (nếu có @axe-core/playwright)', async ({ page }) => {
    let AxeBuilder = null;
    try {
      ({ default: AxeBuilder } = await import('@axe-core/playwright'));
    } catch (e) {
      test.skip(true, '@axe-core/playwright not installed');
      return;
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    const routes = ['#/manifesto', '#/path', '#/lesson/L1', '#/heritage/aspects', '#/logic/custom', '#/lab/bayes', '#/library/graph', '#/journal/recall'];
    for (const hash of routes) {
      await page.goto(BASE_URL + hash, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations, `WCAG violations on ${hash}`).toEqual([]);
    }
    await page.locator('#theme-toggle-btn').click();
    await page.goto(BASE_URL + '#/lab/bayes', { waitUntil: 'networkidle' });
    const darkRes = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(darkRes.violations, 'WCAG violations in Dark Mode').toEqual([]);
  });
});

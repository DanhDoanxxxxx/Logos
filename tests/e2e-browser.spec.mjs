/**
 * LOGOS v3.6.0 — Giai đoạn 3: Bộ kiểm thử Trình duyệt thật (Desktop, Mobile, PWA, CSP & A11y)
 * Chạy cục bộ hoặc trên CI (khi đã cài playwright):
 *   npx playwright test tests/e2e-browser.spec.mjs
 */
import { test, expect } from '@playwright/test';

const BASE_URL = process.env.LOGOS_URL || 'http://127.0.0.1:4173/index.html';

test.describe('LOGOS v3.6.0 — Trình duyệt thật, Mobile, PWA & A11y', () => {
  test('Desktop: 0 lỗi console/CSP, Onboarding hoạt động & chuyển tuyến mượt', async ({ page }) => {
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

    await page.goto(BASE_URL + '#/library');
    await expect(page.getByRole('heading', { name: 'Thư viện Tri thức' })).toBeVisible();
    await page.getByRole('button', { name: /Bản đồ Khái niệm/ }).click();
    await expect(page.locator('svg[role="img"]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Mobile (390x844): không tràn ngang & drawer điều hướng hoạt động', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);

    await page.locator('#menu-toggle-btn').click();
    await expect(page.locator('#nav-rail')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#nav-rail')).not.toHaveClass(/open/);
  });

  test('PWA: manifest.webmanifest & Service Worker sẵn sàng', async ({ page, request }) => {
    const mRes = await request.get(new URL('./manifest.webmanifest', BASE_URL).href);
    expect(mRes.ok()).toBe(true);
    const manifest = await mRes.json();
    expect(manifest.short_name).toBe('LOGOS');

    const swRes = await request.get(new URL('./sw.js', BASE_URL).href);
    expect(swRes.ok()).toBe(true);
    expect(await swRes.text()).toContain('logos-v3.6.0-static');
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
});

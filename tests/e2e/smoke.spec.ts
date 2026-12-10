import { expect, test } from '@playwright/test';
import { collectErrors, prime, ready, scrollToSection } from './helpers';

test.describe('smoke', () => {
  test('home renders every section from content, without console errors', async ({ page }) => {
    const errors = collectErrors(page);
    await prime(page);
    await page.goto('/');
    await expect(page).toHaveTitle('Santheesh S · AI Software Engineer');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Santheesh');
    for (const id of ['about', 'work', 'lab', 'journey', 'contact']) {
      await scrollToSection(page, id);
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    for (const name of [
      'Websites that listen in Tamil.',
      'Fighting claim rejections with an agent.',
      'A second opinion for any codebase.',
    ]) {
      await expect(page.getByRole('heading', { name })).toBeAttached();
    }
    await expect(page.getByRole('heading', { name: 'GHOSTTRACE' })).toBeAttached();
    expect(errors).toEqual([]);
  });

  test('desk photo loads and the loader hands over', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('progressbar', { name: 'Loading' })).toBeVisible();
    await expect(page.locator('#home img[src*="desk-"]').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('progressbar', { name: 'Loading' })).toBeHidden({
      timeout: 20_000,
    });
  });

  test('hero: the intro sits on the monitor, and scrolling zooms into it', async ({
    page,
    isMobile,
  }) => {
    await prime(page);
    await page.goto('/');
    await ready(page);
    if (isMobile) {
      // phones show the photo at its own shape, then the intro as plain text below
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('[data-screen-window] h1')).toHaveCount(0);
      return;
    }
    const win = page.locator('[data-screen-window]');
    await expect(win.getByRole('heading', { level: 1 })).toBeVisible();
    const before = (await win.boundingBox())!;
    await page.evaluate(() => window.scrollTo(0, innerHeight * 0.3));
    await page.waitForTimeout(600);
    const after = await win.boundingBox();
    expect(after === null || after.width > before.width).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await expect(win.getByRole('link', { name: 'See my work' })).toBeVisible();
  });

  test('404 stays on theme', async ({ page }) => {
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'command not found: /does-not-exist',
    );
    await expect(page.getByRole('link', { name: /home/ })).toHaveAttribute('href', '/');
  });
});

test.describe('theme', () => {
  test('toggle persists, and there is no flash on reload', async ({ page }) => {
    await prime(page, 'dark');
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    // the inline script must set the theme before any stylesheet/JS runs
    await page.addInitScript(() => {
      document.addEventListener(
        'DOMContentLoaded',
        () =>
          ((window as unknown as { __t: string | null }).__t =
            document.documentElement.getAttribute('data-theme')),
        { once: true },
      );
    });
    await page.reload();
    expect(await page.evaluate(() => (window as unknown as { __t: string | null }).__t)).toBe(
      'light',
    );
  });

  test('command palette toggles theme and navigates', async ({ page }) => {
    await prime(page, 'dark');
    await page.goto('/');
    await ready(page);
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(dialog).toBeVisible();
    await page.keyboard.type('toggle theme');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.keyboard.press('Control+k');
    await page.keyboard.type('contact');
    await page.keyboard.press('Enter');
    await expect(page.locator('#contact')).toBeInViewport({ timeout: 5000 });
  });
});

test.describe('fallbacks', () => {
  test('reduced motion keeps the hero still, with no scroll pin', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await prime(page);
    await page.goto('/');
    await expect(page.locator('#home img[src*="desk-"]').first()).toBeVisible();
    const h = await page.locator('#home').evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThan(page.viewportSize()!.height * 1.5);
    await ctx.close();
  });
});

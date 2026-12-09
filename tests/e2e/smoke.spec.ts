import { expect, test } from '@playwright/test';
import { collectErrors, prime, ready, scrollToSection } from './helpers';

test.describe('smoke', () => {
  test('home renders every section from content, without console errors', async ({ page }) => {
    const errors = collectErrors(page);
    await prime(page);
    await page.goto('/');
    await expect(page).toHaveTitle('Santheesh S · AI Software Engineer');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Santheesh');
    for (const id of ['work', 'lab', 'journey', 'contact']) {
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

  test('3D scene mounts a canvas and the loader hands over', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('progressbar', { name: 'Loading the lab' })).toBeVisible();
    await expect(page.locator('#home canvas:not([data-rain])')).toBeAttached({ timeout: 20_000 });
    await expect(page.getByRole('progressbar', { name: 'Loading the lab' })).toBeHidden({
      timeout: 20_000,
    });
  });

  test('scroll fly-through drives hero progress forwards and back', async ({ page, isMobile }) => {
    await prime(page);
    await page.goto('/');
    await page.locator('#home canvas:not([data-rain])').waitFor({ state: 'attached' });
    if (isMobile) {
      // phones get the framed scene card above the copy instead of a scroll pin
      const card = page.locator('[data-hero-card]');
      await expect(card).toBeVisible();
      const box = (await card.boundingBox())!;
      expect(box.height).toBeLessThan(page.viewportSize()!.height * 0.6);
      await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
      return;
    }
    const progress = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollTop /
          (document.getElementById('home')!.offsetHeight - innerHeight),
      );
    await page.evaluate(() =>
      window.scrollTo(0, document.getElementById('home')!.offsetHeight - innerHeight),
    );
    await page.waitForTimeout(500);
    expect(await progress()).toBeGreaterThan(0.95);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await expect(page.locator('[data-hero-ui]').first()).toBeVisible();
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
  test('reduced motion shows the static still and no canvas', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await prime(page);
    await page.goto('/');
    await expect(page.locator('#home img[src*="hero-still-dark"]')).toBeVisible();
    await expect(page.locator('#home canvas:not([data-rain])')).toHaveCount(0);
    await ctx.close();
  });

  test('no WebGL shows the still with the HTML overlay', async ({ page }) => {
    await prime(page, 'light');
    await page.goto('/?nowebgl');
    await expect(page.locator('#home img[src*="hero-still-light"]')).toBeVisible();
    await expect(page.getByRole('link', { name: /See my work/ })).toBeVisible();
  });
});

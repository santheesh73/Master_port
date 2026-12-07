import { expect, test } from '@playwright/test';
import { prime, ready } from './helpers';

test('Agent Run: starts from the palette, plays, and Esc restores the page', async ({ page }) => {
  await prime(page);
  await page.goto('/');
  await ready(page);
  const before = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('combobox').fill('Play Agent Run');
  await page.keyboard.press('Enter');
  const game = page.getByRole('dialog', { name: 'Agent Run game' });
  await expect(game).toBeVisible();
  await expect(game).toHaveAttribute('data-status', 'ready');
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  await page.keyboard.press('Space');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(600);
  await page.keyboard.up('ArrowRight');
  await expect(game).toHaveAttribute('data-status', 'play');
  await page.keyboard.press('Escape');
  await expect(game).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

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

test('Dossier reader: opens from the hero, flips with keys and buttons, returns focus', async ({
  page,
}) => {
  await prime(page);
  await page.goto('/');
  await ready(page);
  const opener = page.getByRole('link', { name: /Open my résumé/ });
  await opener.focus();
  await page.keyboard.press('Enter');
  const reader = page.getByRole('dialog', { name: 'Dossier reader' });
  await expect(reader).toBeVisible();
  await expect(reader).toHaveAttribute('data-at', '0');
  await expect(reader.getByRole('img', { name: /signature/ })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(reader).toHaveAttribute('data-at', '1');
  await reader.getByRole('button', { name: 'Next page' }).click();
  await expect(reader).toHaveAttribute('data-at', '2');
  await reader.getByRole('button', { name: 'Previous page' }).click();
  await expect(reader).toHaveAttribute('data-at', '1');
  // focus stays inside while tabbing
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  expect(await reader.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(reader).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('Power menu: opens from the palette and the monitor, Esc closes, an item navigates', async ({
  page,
  isMobile,
}) => {
  await prime(page);
  await page.goto('/');
  await ready(page);
  const menu = page.getByRole('dialog', { name: 'Power menu' });
  await page.keyboard.press('ControlOrMeta+k');
  await page.getByRole('combobox').fill('Power menu');
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('button')).toHaveCount(9);
  await expect(menu.getByRole('button', { name: /01\s*Home/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);

  if (!isMobile) {
    await page.locator('[data-power-button]').click();
    await expect(menu).toBeVisible();
  } else {
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByRole('combobox').fill('Power menu');
    await page.keyboard.press('Enter');
  }
  await menu.getByRole('button', { name: /06\s*Contact/ }).click();
  await expect(menu).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => document.getElementById('contact')!.getBoundingClientRect().top),
    )
    .toBeLessThan(200);
});

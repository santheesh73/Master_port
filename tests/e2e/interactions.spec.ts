import { expect, test } from '@playwright/test';
import { prime, scrollToSection } from './helpers';

test('work cards expand "How I built it"', async ({ page }) => {
  await prime(page);
  await page.goto('/');
  await scrollToSection(page, 'project-pulse');
  const card = page.locator('#project-pulse');
  const btn = card.getByRole('button', { name: /How I built it/ });
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(card.getByText(/next_escalation_at/)).toBeVisible();
  await expect(card.getByText(/AI Incident Commander/)).toBeVisible();
});

test('lab carousel moves with the arrow keys', async ({ page }) => {
  await prime(page);
  await page.goto('/');
  await scrollToSection(page, 'lab');
  const track = page.locator('#lab-track');
  await track.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(700);
  expect(await track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);
});

test('contact: form validates and falls back to mailto', async ({ page }) => {
  await prime(page);
  await page.goto('/');
  await scrollToSection(page, 'contact');
  await page.getByRole('button', { name: /^Send/ }).click();
  await expect(page.getByText('Tell me your name.')).toBeVisible();
  await page.locator('input[name="name"]').fill('Asha');
  await page.locator('input[name="email"]').fill('asha@example.com');
  await page
    .locator('textarea[name="message"]')
    .fill('Hello — would love to chat about an internship.');
  await page.getByRole('button', { name: /^Send/ }).click();
  await expect(page.getByText(/mail app should be open/)).toBeVisible();
});

import { expect, test } from '@playwright/test';
import { prime, ready, scrollToSection } from './helpers';

test('scene controls run the agent and pull the lever', async ({ page, isMobile }) => {
  test.skip(isMobile, 'controls row is desktop-only; touch uses the scene directly');
  await prime(page, 'dark');
  await page.goto('/');
  await page.locator('#home canvas:not([data-rain])').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: 'click the screen' }).click();
  await expect(page.locator('[data-terminal-mirror]')).toContainText('ready for your task.', {
    timeout: 8000,
  });
  await page.getByRole('button', { name: 'pull the lever' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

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

test('contact: dossier opens the résumé, form validates and falls back to mailto', async ({
  page,
}) => {
  await prime(page);
  await page.goto('/');
  await scrollToSection(page, 'contact');
  await page
    .getByRole('button', { name: /Résumé/ })
    .first()
    .click();
  const dialog = page.getByRole('dialog', { name: 'Dossier reader' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Download PDF/ }).first()).toHaveAttribute(
    'href',
    '/resume.pdf',
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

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

test('easter egg: sudo hire santheesh', async ({ page }) => {
  await prime(page);
  await page.goto('/');
  await ready(page);
  await page.locator('body').click({ position: { x: 5, y: 300 } });
  await page.keyboard.type('sudo hire santheesh', { delay: 20 });
  await expect(page.getByText('✓ permission granted')).toBeVisible();
  await expect(page.locator('#contact')).toBeInViewport({ timeout: 8000 });
});

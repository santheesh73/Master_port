import type { Page } from '@playwright/test';

/** Skip the boot loader and pin a theme before the page loads. */
export async function prime(page: Page, theme: 'dark' | 'light' = 'dark') {
  await page.addInitScript((t) => {
    // only on the first load, so reload tests see what the app persisted
    if (!sessionStorage.getItem('ss-primed')) {
      localStorage.setItem('ss-theme', t);
      sessionStorage.setItem('ss-primed', '1');
    }
    sessionStorage.setItem('ss-booted', '1');
  }, theme);
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

export async function scrollToSection(page: Page, id: string) {
  await page.evaluate((id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  }, id);
  await page.waitForTimeout(600);
}

export async function ready(page: Page) {
  await page.locator('html[data-ready="1"]').waitFor({ state: 'attached' });
}

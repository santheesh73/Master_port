import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { prime } from './helpers';

for (const theme of ['dark', 'light'] as const) {
  test(`no axe violations (${theme})`, async ({ page }) => {
    await prime(page, theme);
    // static still keeps the audit deterministic; the canvas has its own role="img" label
    await page.goto('/?still');
    await page.evaluate(async () => {
      for (const id of ['work', 'lab', 'journey', 'contact']) {
        document.getElementById(id)?.scrollIntoView();
        await new Promise((r) => setTimeout(r, 300));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page: page as never })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const summary = results.violations.map(
      (v) =>
        `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')} — ${v.nodes[0]?.failureSummary?.split('\n')[1] ?? ''}`,
    );
    expect(summary).toEqual([]);
  });
}

for (const [name, cmd, dialog] of [
  ['dossier reader', 'Open résumé', 'Dossier reader'],
  ['power menu', 'Power menu', 'Power menu'],
  ['agent run', 'Play Agent Run', 'Agent Run game'],
] as const) {
  test(`no axe violations in the ${name}`, async ({ page }) => {
    await prime(page);
    await page.goto('/?still');
    await page.locator('html[data-ready="1"]').waitFor({ state: 'attached' });
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByRole('combobox').fill(cmd);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: dialog })).toBeVisible();
    await page.waitForTimeout(1200);
    const results = await new AxeBuilder({ page: page as never })
      .include('[role="dialog"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}

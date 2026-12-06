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

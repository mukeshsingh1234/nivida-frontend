import AxeBuilder from '@axe-core/playwright';
import { expect, test as base } from '@playwright/test';

/**
 * Shared e2e fixtures. `expectNoA11yViolations()` runs axe on the current page
 * (WCAG 2.1 A and AA), as required for every page in frontend-lld.md, section 7.
 */
export const test = base.extend<{ expectNoA11yViolations: () => Promise<void> }>({
  expectNoA11yViolations: async ({ page }, provide) => {
    await provide(async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  },
});

export { expect };

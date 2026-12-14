import { AxeBuilder } from '@axe-core/playwright';
import { runReview } from './browser-review.mjs';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const report = await runReview('axe.json', async ({ page }) => {
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  return {
    engine: result.testEngine,
    checkedAt: result.timestamp,
    tags,
    passedRules: result.passes.length,
    inapplicableRules: result.inapplicable.length,
    violations: result.violations,
    incomplete: result.incomplete,
  };
});

if (report) {
  const count = report.samples.reduce((total, sample) => total + sample.violations.length, 0);
  const pending = report.samples.reduce((total, sample) => total + sample.incomplete.length, 0);
  console.log(`${report.samples.length} 個狀態，違規 ${count} 項，待人工判讀 ${pending} 項。`);
  if (count > 0) process.exitCode = 1;
}

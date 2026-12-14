import { join } from 'node:path';
import { runReview } from './browser-review.mjs';

await runReview('screenshots.json', async ({ page, viewport, phase, outputDir }) => {
  const screenshot = `${viewport.width}-${phase}.png`;
  const layout = await page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const contentWidth = (document.scrollingElement ?? document.documentElement).scrollWidth;
    return { viewportWidth, contentWidth, overflowPx: Math.max(0, contentWidth - viewportWidth) };
  });
  await page.screenshot({ path: join(outputDir, screenshot), animations: 'disabled' });
  return { screenshot, ...layout };
});

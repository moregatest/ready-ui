import { mkdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const profiles = [
  { viewport: { width: 320, height: 740 }, isMobile: true },
  { viewport: { width: 768, height: 1024 }, isMobile: true },
  { viewport: { width: 1440, height: 900 }, isMobile: false },
];

function targetUrl(input) {
  if (!/^[a-z][a-z\d+.-]*:/i.test(input)) return pathToFileURL(resolve(input)).href;
  const url = new URL(input);
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) {
    throw new Error('請提供完整網頁網址或本機 HTML 檔案路徑。');
  }
  return url.href;
}

async function observe(page, phase, scenario) {
  if (!scenario) return { state: '初始畫面' };
  try {
    const state = await scenario[phase](page);
    if (typeof state !== 'string' || !state.trim()) {
      throw new Error('操作模組須回傳觀察到的狀態文字。');
    }
    return { state };
  } catch (error) {
    const actionError = String(error?.message || error || '操作模組中止');
    return { state: '操作未達預期，見此狀態的證據。', actionError };
  }
}

async function collect(url, outputDir, scenarioPath, filename, inspect) {
  await mkdir(dirname(outputDir), { recursive: true });
  await mkdir(outputDir);
  const report = {
    url, scenario: scenarioPath, startedAt: new Date().toISOString(), complete: false, samples: [],
  };
  let browser;
  let step = '讀取操作模組';
  try {
    const scenario = scenarioPath ? await import(pathToFileURL(scenarioPath).href) : null;
    if (scenario && (typeof scenario.before !== 'function' || typeof scenario.after !== 'function')) {
      throw new Error('操作模組須匯出 before(page) 與 after(page)。');
    }
    step = '開啟瀏覽器';
    browser = await chromium.launch();
    report.browser = { name: 'Chromium', version: browser.version() };
    for (const { viewport, isMobile } of profiles) {
      step = `${viewport.width}px 開啟頁面`;
      const context = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, deviceScaleFactor: 1 });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(15_000);
        const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
        if (response && !response.ok()) throw new Error(`HTTP ${response.status()}`);
        for (const phase of (scenario ? ['before', 'after'] : ['initial'])) {
          step = `${viewport.width}px ${phase}`;
          const observation = await observe(page, phase, scenario);
          const sample = { ...viewport, isMobile, phase, ...observation, url: page.url() };
          report.samples.push(sample);
          await page.waitForFunction(() => document.fonts.status === 'loaded');
          Object.assign(sample, await inspect({ page, viewport, phase, outputDir }));
          if (sample.actionError) break;
        }
      } finally {
        await context.close();
      }
    }
    const failed = report.samples.find(sample => sample.actionError);
    if (failed) {
      step = `${failed.width}px ${failed.phase}`;
      throw new Error(failed.actionError);
    }
    report.complete = true;
  } catch (error) {
    report.error = `${step} — ${error.message}`;
    throw new Error(report.error, { cause: error });
  } finally {
    try {
      await browser?.close();
    } finally {
      const reportPath = join(outputDir, filename);
      await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
      console.log(reportPath);
    }
  }
  return report;
}

export async function runReview(filename, inspect) {
  const args = process.argv.slice(2);
  const usage = `用法　node scripts/${basename(process.argv[1])} <網址或本機網頁> <新輸出目錄> [操作模組.mjs]`;
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
    return;
  }
  try {
    if (args.length < 2 || args.length > 3 || args.some(arg => !arg.trim())) throw new Error(usage);
    const [target, output, scenario] = args;
    return await collect(targetUrl(target), resolve(output), scenario ? resolve(scenario) : null, filename, inspect);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

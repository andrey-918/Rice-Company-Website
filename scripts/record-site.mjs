import { mkdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';

// Usage: node scripts/record-site.mjs https://your-site.example [output-directory]
const target = process.argv[2];
if (!target || !/^https?:\/\//i.test(target)) {
  console.error('Укажите URL: node scripts/record-site.mjs https://your-site.example');
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Установите Playwright: npm install --no-save --package-lock=false playwright');
  console.error('Затем браузер: npx playwright install chromium');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.resolve(process.argv[3] || `recordings/${stamp}`);
await mkdir(output, { recursive: true });
const profiles = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, mobile: false },
  { name: 'tablet', viewport: { width: 820, height: 1180 }, mobile: true },
  { name: 'phone', viewport: { width: 390, height: 844 }, mobile: true },
];
const report = {
  url: target,
  recordedAt: new Date().toISOString(),
  note: 'Responsive browser emulation; physical device cutouts and browser chrome are not recorded.',
  profiles: [],
};
let browser;
let failed = false;

async function scrollTour(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(1800);
  // A bounded tour avoids infinite scrolling on unexpectedly long pages.
  for (let step = 0; step < 45; step++) {
    const bottom = await page.evaluate(() =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4);
    if (bottom) break;
    await page.evaluate(() => window.scrollBy({
      top: window.innerHeight * 0.68,
      behavior: 'smooth',
    }));
    await page.waitForTimeout(1300);
  }
  await page.waitForTimeout(1600);
}

async function showInteractions(page, mobile) {
  const firstProduct = page.locator('#products article').first();
  await firstProduct.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  if (mobile) {
    const cardToggle = firstProduct.locator('button[aria-expanded]');
    await cardToggle.click();
    await page.waitForTimeout(900);
    await cardToggle.click();
    await page.waitForTimeout(700);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(900);
    await page.locator('#top').getByRole('button', { name: /Обсудить условия|Discuss terms/ }).click();
  } else {
    await firstProduct.hover();
    await page.waitForTimeout(1000);
    await firstProduct.getByRole('button', { name: /Узнать цену|Get a quote/ }).click();
  }
  await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
  await page.waitForTimeout(1200);
  await page.locator('[role="dialog"] button').first().click();
  await page.waitForTimeout(500);

  if (mobile) {
    const menu = page.locator('header button[aria-expanded]');
    await menu.click();
    await page.waitForTimeout(1000);
    await menu.click();
    await page.waitForTimeout(600);
  }
}

async function collectInfo(page) {
  return page.evaluate(() => {
    const visible = element => Boolean(element.getClientRects().length);
    return {
      capturedAt: new Date().toISOString(),
      title: document.title,
      url: location.href,
      viewport: { width: innerWidth, height: innerHeight },
      pageHeight: document.documentElement.scrollHeight,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      headings: [...document.querySelectorAll('h1, h2, h3')]
        .filter(visible).map(el => ({ level: el.tagName, text: el.textContent.trim() })),
      navigation: [...document.querySelectorAll('header nav a')]
        .filter(visible).map(el => ({ text: el.textContent.trim(), href: el.getAttribute('href') })),
      contacts: [...document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]')]
        .map(el => ({ text: el.textContent.trim(), href: el.getAttribute('href') })),
      footerText: document.querySelector('footer')?.innerText || '',
    };
  });
}

try {
  browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
  for (const profile of profiles) {
    console.log(`Запись: ${profile.name} (${profile.viewport.width}×${profile.viewport.height})`);
    const context = await browser.newContext({
      viewport: profile.viewport,
      screen: profile.viewport,
      deviceScaleFactor: 1,
      isMobile: profile.mobile,
      hasTouch: profile.mobile,
      locale: 'ru-RU',
      recordVideo: { dir: output, size: profile.viewport },
    });
    const entry = {
      device: profile.name,
      viewport: profile.viewport,
      languages: {},
      errors: [],
      consoleErrors: [],
    };
    report.profiles.push(entry);
    let video;
    try {
      const page = await context.newPage();
      video = page.video();
      page.setDefaultTimeout(15000);
      page.on('pageerror', error => entry.consoleErrors.push(error.message));
      await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.locator('h1').waitFor({ state: 'visible' });
      await page.evaluate(() => Promise.race([
        document.fonts.ready,
        new Promise(resolve => setTimeout(resolve, 5000)),
      ]));
      await page.waitForTimeout(2000);
      entry.languages.ru = await collectInfo(page);
      await page.screenshot({ path: path.join(output, `${profile.name}-ru.png`) });
      await showInteractions(page, profile.mobile);
      await scrollTour(page);

      // The footer switch is available on all three layouts.
      const switcher = page.locator('footer button[aria-label="Сменить язык"]');
      await switcher.scrollIntoViewIfNeeded();
      await switcher.click();
      await page.waitForFunction(() => document.querySelector('h1')?.textContent.includes('Kuban rice'));
      await page.waitForTimeout(1400);
      entry.languages.en = await collectInfo(page);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      await page.waitForTimeout(1800);
      await page.screenshot({ path: path.join(output, `${profile.name}-en.png`) });
      await showInteractions(page, profile.mobile);
      await scrollTour(page);
    } catch (error) {
      failed = true;
      entry.errors.push(String(error));
      console.error(`${profile.name}: ${error.message}`);
    } finally {
      // Closing the context finalizes the WebM file; do not skip this step.
      await context.close();
      if (video) {
        const recorded = await video.path();
        const destination = path.join(output, `${profile.name}.webm`);
        await rename(recorded, destination);
        entry.video = path.basename(destination);
      }
      await writeFile(path.join(output, 'site-report.json'), JSON.stringify(report, null, 2));
    }
  }
} catch (error) {
  failed = true;
  report.error = String(error);
  console.error(error.message);
} finally {
  await browser?.close();
  await writeFile(path.join(output, 'site-report.json'), JSON.stringify(report, null, 2));
}
console.log(`Результаты: ${output}`);
if (failed) process.exitCode = 1;

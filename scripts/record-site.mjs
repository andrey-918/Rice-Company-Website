import { mkdir, rename, writeFile } from 'node:fs/promises';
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

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.resolve(process.argv[3] || `recordings/${timestamp}`);
const videoPath = path.join(output, 'site-overview.webm');
const thumbnailPath = path.join(output, 'preview.png');
await mkdir(output, { recursive: true });

const report = {
  url: target,
  recordedAt: new Date().toISOString(),
  device: 'desktop',
  viewport: { width: 1440, height: 900 },
  video: path.basename(videoPath),
  thumbnail: path.basename(thumbnailPath),
  errors: [],
};

let browser;
let context;
let video;

async function pause(page, milliseconds = 1400) {
  await page.waitForTimeout(milliseconds);
}

async function scrollTo(page, top, duration = 950) {
  await page.evaluate(async ({ top, duration }) => {
    const start = window.scrollY;
    const distance = top - start;
    if (Math.abs(distance) < 2) return;

    await new Promise(resolve => {
      const startTime = performance.now();
      const step = now => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - ((-2 * progress + 2) ** 3) / 2;
        window.scrollTo(0, start + distance * eased);
        if (progress < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }, { top, duration });
}

async function visitSection(page, selector, hold = 2300) {
  const section = page.locator(selector);
  const top = await section.evaluate(element => {
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    return Math.max(0, window.scrollY + element.getBoundingClientRect().top - headerHeight - 24);
  });
  await scrollTo(page, top);
  await pause(page, hold);
}

async function preparePage(page) {
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('h1').waitFor({ state: 'visible' });
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise(resolve => setTimeout(resolve, 6000)),
  ]));
  await page.waitForFunction(() => [...document.images].every(image => image.complete), null, { timeout: 15000 });
  await pause(page, 1800);
}

async function makeThumbnail() {
  const thumbnailContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    locale: 'ru-RU',
  });
  try {
    const page = await thumbnailContext.newPage();
    await preparePage(page);
    await page.evaluate(() => {
      const badge = document.createElement('div');
      badge.id = 'site-overview-preview';
      badge.setAttribute('aria-hidden', 'true');
      badge.style.cssText = [
        'position:fixed',
        'left:48px',
        'bottom:42px',
        'z-index:2147483647',
        'display:flex',
        'align-items:center',
        'gap:22px',
        'padding:18px 26px',
        'border:1px solid rgba(255,255,255,.28)',
        'border-radius:16px',
        'background:rgba(60,22,35,.92)',
        'box-shadow:0 12px 40px rgba(0,0,0,.24)',
        'color:#fff',
        'font-family:Manrope,Arial,sans-serif',
        'backdrop-filter:blur(12px)',
      ].join(';');

      const logo = document.createElement('img');
      logo.src = new URL('images/logo-cream.png', window.location.href).href;
      logo.alt = '';
      logo.style.cssText = 'width:142px;height:66px;object-fit:contain';

      const label = document.createElement('div');
      label.innerHTML = '<div style="font-size:13px;font-weight:700;letter-spacing:.18em;color:#F3D899">ОБЗОР САЙТА</div><div style="margin-top:5px;font-size:23px;font-weight:600">Зерновые Решения</div>';

      badge.append(logo, label);
      document.body.append(badge);
    });
    await page.waitForFunction(() => {
      const logo = document.querySelector('#site-overview-preview img');
      return logo?.complete && logo.naturalWidth > 0;
    }, null, { timeout: 15000 });
    await page.screenshot({ path: thumbnailPath, type: 'png' });
  } finally {
    await thumbnailContext.close();
  }
}

try {
  browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
  context = await browser.newContext({
    viewport: report.viewport,
    screen: report.viewport,
    deviceScaleFactor: 1,
    locale: 'ru-RU',
    recordVideo: { dir: output, size: report.viewport },
  });
  const page = await context.newPage();
  video = page.video();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => report.errors.push(error.message));

  console.log(`Записываю desktop-обзор: ${target}`);
  await preparePage(page);
  await pause(page, 1800);

  for (const selector of [
    '#top',
    '[aria-label="Преимущества компании"]',
    '#about',
    '#products',
  ]) {
    await visitSection(page, selector, 2000);
  }

  const productCards = page.locator('#products article');
  for (let index = 0; index < await productCards.count(); index++) {
    const card = productCards.nth(index);
    const bounds = await card.boundingBox();
    if (!bounds) continue;
    await page.mouse.move(bounds.x + bounds.width * 0.65, bounds.y + bounds.height * 0.7, { steps: 18 });
    await pause(page, 900);
    if (index === 0) {
      await card.getByRole('button', { name: /Узнать цену|Get a quote/ }).click();
      await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
      await pause(page, 1800);
      await page.locator('[role="dialog"] button').first().click();
      await pause(page, 500);
    }
  }

  await page.mouse.move(20, 20, { steps: 10 });
  await visitSection(page, '#documents', 2000);
  await visitSection(page, '#contacts', 2000);
  await visitSection(page, 'footer', 2000);
  const pageBottom = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  await scrollTo(page, pageBottom);
  await pause(page, 2000);

  await context.close();
  context = undefined;
  const temporaryVideo = await video.path();
  await rename(temporaryVideo, videoPath);
  await makeThumbnail();
  await writeFile(path.join(output, 'site-report.json'), JSON.stringify(report, null, 2));
  console.log(`Видео: ${videoPath}`);
  console.log(`Превью: ${thumbnailPath}`);
} catch (error) {
  report.errors.push(String(error));
  console.error(error);
  process.exitCode = 1;
} finally {
  await context?.close();
  await browser?.close();
  if (report.errors.length > 0) {
    await writeFile(path.join(output, 'site-report.json'), JSON.stringify(report, null, 2));
  }
}

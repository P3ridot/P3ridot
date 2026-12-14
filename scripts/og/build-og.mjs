import { chromium } from 'playwright';
import data from './og-data.json' with { type: 'json' };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(new URL('template.html', import.meta.url).href);
  await page.evaluate(async data => {
    render(data);
    await document.querySelector('img').decode();
    const fonts = await document.fonts.load('500 14px "Inter Variable"', data.location);
    await document.fonts.ready;
    if (!fonts.length) throw new Error('Inter failed to load');

    const portrait = document.querySelector('figure').getBoundingClientRect();
    for (const badge of document.querySelectorAll('.badge')) {
      const box = badge.getBoundingClientRect();
      if (badge.scrollWidth > badge.clientWidth || box.right > portrait.left || box.bottom > portrait.bottom) {
        throw new Error(`Badge overflow: ${badge.textContent}`);
      }
    }
  }, data);
  await page.screenshot({ path: 'resources/banner.png' });
} finally {
  await browser.close();
}

const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/root/.cache/puppeteer/chrome/linux-149.0.7827.22/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 15000 });
  await page.screenshot({ path: '/home/user/app-screenshot.png', fullPage: true });

  // Type a vibe
  await page.type('input[placeholder="Desired Vibe"]', 'adventurous');

  // Click button by finding element whose text is "Give Me Ideas"
  const el = await page.evaluateHandle(() => {
    for (const e of document.querySelectorAll('*')) {
      if (e.childElementCount === 0 && e.textContent.trim() === 'Give Me Ideas') return e;
    }
  });
  const box = await el.boundingBox();
  if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: '/home/user/app-results.png', fullPage: true });

  await browser.close();
  console.log('Done');
})();

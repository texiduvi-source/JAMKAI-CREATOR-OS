const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

async function generate() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const iconSvg = fs.readFileSync(path.join(__dirname, '../public/icon.svg'), 'utf-8');
  const maskableSvg = fs.readFileSync(path.join(__dirname, '../public/icon-maskable.svg'), 'utf-8');

  // 1. 512x512
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(`<body style="margin:0;padding:0;overflow:hidden;background:transparent;"><div style="width:512px;height:512px;">${iconSvg}</div></body>`);
  await page.screenshot({ path: path.join(__dirname, '../public/pwa-512x512.png'), omitBackground: false });

  // 2. 192x192
  await page.setViewportSize({ width: 192, height: 192 });
  await page.setContent(`<body style="margin:0;padding:0;overflow:hidden;background:transparent;"><div style="width:192px;height:192px;">${iconSvg}</div></body>`);
  await page.screenshot({ path: path.join(__dirname, '../public/pwa-192x192.png'), omitBackground: false });

  // 3. 180x180 (apple-touch-icon)
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(`<body style="margin:0;padding:0;overflow:hidden;background:transparent;"><div style="width:180px;height:180px;">${iconSvg}</div></body>`);
  await page.screenshot({ path: path.join(__dirname, '../public/apple-touch-icon.png'), omitBackground: false });

  // 4. 512x512 maskable
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(`<body style="margin:0;padding:0;overflow:hidden;background:transparent;"><div style="width:512px;height:512px;">${maskableSvg}</div></body>`);
  await page.screenshot({ path: path.join(__dirname, '../public/pwa-maskable-512x512.png'), omitBackground: false });

  // 5. 64x64 favicon.png
  await page.setViewportSize({ width: 64, height: 64 });
  await page.setContent(`<body style="margin:0;padding:0;overflow:hidden;background:transparent;"><div style="width:64px;height:64px;">${iconSvg}</div></body>`);
  await page.screenshot({ path: path.join(__dirname, '../public/favicon.png'), omitBackground: false });

  await browser.close();
  console.log('Generated all PWA icons successfully.');
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});

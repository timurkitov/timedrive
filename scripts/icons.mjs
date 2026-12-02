// Renders public/favicon.svg into the PNG icons iOS and Android need.
// Run with: npm run icons
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const art = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const out = (name) => new URL(`../public/${name}`, import.meta.url);

// The plain icons keep the rounded calendar on a transparent ground. iOS fills
// transparency with black and Android masks the edges, so those versions get
// an opaque square with the calendar scaled into the safe middle.
const plain = (size) => svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
const square = (size, scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">` +
  `<rect width="1024" height="1024" fill="#f4f5f7"/>` +
  `<g transform="translate(512 530) scale(${scale}) translate(-512 -512)">${art}</g></svg>`;
const jobs = [
  { name: 'icon-192.png', size: 192, svg: plain(192), transparent: true },
  { name: 'icon-512.png', size: 512, svg: plain(512), transparent: true },
  { name: 'apple-touch-icon.png', size: 180, svg: square(180, 0.86), transparent: false },
  { name: 'icon-maskable-512.png', size: 512, svg: square(512, 0.72), transparent: false },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const job of jobs) {
  await page.setViewportSize({ width: job.size, height: job.size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${job.svg}</body></html>`);
  await page.screenshot({ path: out(job.name).pathname.replace(/^\/(\w:)/, '$1'), omitBackground: job.transparent });
  console.log('wrote', job.name);
}
await browser.close();

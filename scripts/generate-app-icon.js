'use strict';
/* Exports the approved G-3D icon to build/icon.png and build/icon.ico.
 * Renders the SVG from docs/app-icon-preview-3d.html with Playwright. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const preview = path.join(root, 'docs', 'app-icon-preview-3d.html');
const outDir = path.join(root, 'build');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('file://' + preview);
  await page.waitForSelector('svg.icon');
  const sizes = [16, 32, 48, 64, 128, 256];
  const pngs = [];
  for (const size of sizes) {
    await page.evaluate((s) => {
      const el = document.querySelector('svg.icon');
      el.style.width = s + 'px';
      el.style.height = s + 'px';
      el.style.filter = 'none';
    }, size);
    const file = path.join(outDir, `icon-${size}.png`);
    await page.locator('svg.icon').screenshot({ path: file, omitBackground: true });
    pngs.push({ size, buffer: fs.readFileSync(file) });
    console.log(`rendered ${size}x${size} (${pngs[pngs.length - 1].buffer.length} bytes)`);
  }
  fs.writeFileSync(path.join(outDir, 'icon.png'), pngs[pngs.length - 1].buffer);

  // ICO with PNG-compressed entries (supported by Windows Vista+).
  const count = pngs.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(count, 4);
  let offset = 6 + 16 * count;
  const entries = [];
  for (const p of pngs) {
    const e = Buffer.alloc(16);
    e[0] = p.size >= 256 ? 0 : p.size;
    e[1] = p.size >= 256 ? 0 : p.size;
    e[2] = 0; e[3] = 0;
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(p.buffer.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += p.buffer.length;
    entries.push(e);
  }
  fs.writeFileSync(path.join(outDir, 'icon.ico'), Buffer.concat([header, ...entries, ...pngs.map((p) => p.buffer)]));
  for (const p of pngs.filter((x) => x.size !== 256)) fs.unlinkSync(path.join(outDir, `icon-${p.size}.png`));
  console.log(`written ${path.relative(root, path.join(outDir, 'icon.ico'))} and icon.png`);
  await browser.close();
})().catch((e) => { console.error('ICON_FAIL', e); process.exitCode = 1; });

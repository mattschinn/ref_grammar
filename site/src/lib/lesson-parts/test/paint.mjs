// Draw the typewriter's pieces (art/art.ts) to art/*.png:  node src/lib/lesson-parts/test/paint.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { open } from './browser.mjs';

const page = await open('art.html', { w: 1200, h: 900 });
try {
  const pics = await page.until('window.PNGS', 40000);
  for (const [name, url] of Object.entries(pics)) {
    const file = fileURLToPath(new URL(`../art/${name}.png`, import.meta.url));
    const png = await sharp(Buffer.from(url.split(',')[1], 'base64')).png({ palette: true, colours: 128, effort: 10 }).toBuffer();
    writeFileSync(file, png);
    console.log(name, (png.length / 1024).toFixed(1) + ' KB');
  }
} finally { await page.close(); }

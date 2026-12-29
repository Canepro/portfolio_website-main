// Lay a run's captures out as readable sheets, light beside dark, so all of them can be inspected.
import { mkdirSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [captures, output] = process.argv.slice(2);
if (!captures?.startsWith('/') || !output?.startsWith('/') || process.argv.length !== 4)
  throw new Error('Usage: contact-sheets.mjs /absolute/captures /absolute/new-sheets-dir');
const root = realpathSync(fileURLToPath(new URL('../../../../', import.meta.url)));
if (`${resolve(realpathSync(dirname(output)), basename(output))}/`.startsWith(`${root}/`))
  throw new Error('Sheets must be outside the checkout');

const HEIGHT = 1568;
const GAP = 8;
// Desktop pages shrink to fit side by side. Phone pages stay full size and wrap once per theme.
const layouts = { 1440: { scale: 0.544, columns: 1 }, 390: { scale: 1, columns: 2 } };

// The run record says which captures belong here, so a partial folder cannot pass as a whole one.
const run = JSON.parse(readFileSync(resolve(captures, 'run.json'), 'utf8'));
if (run.contract !== 'portfolio-ui-smoke/v1' || !run.states.length || run.gaps.length)
  throw new Error(`This run is not complete: ${run.gaps.join(', ') || 'no captures recorded'}`);
const files = readdirSync(captures).filter(file => file.endsWith('.png'));
const recorded = new Set(run.states.map(state => state.screenshot));
const odd = [...new Set([...files, ...recorded])].filter(
  file => !files.includes(file) || !recorded.has(file)
);
if (odd.length) throw new Error(`Captures and run.json disagree: ${odd.join(', ')}`);

const views = new Map();
for (const { name, viewport, contextTheme, screenshot } of run.states) {
  const key = `${viewport.width}-${name}`;
  views.set(key, { ...views.get(key), width: viewport.width, [contextTheme]: screenshot });
}
const unpaired = [...views].filter(([, view]) => !view.light || !view.dark).map(([key]) => key);
if (unpaired.length || views.size * 2 !== files.length)
  throw new Error(`Every view needs one light and one dark capture: ${unpaired.join(', ')}`);
mkdirSync(output); // Refuse to mix sheets from two runs.

async function load(file, scale) {
  const image = sharp(resolve(captures, file), { limitInputPixels: false });
  const { width } = await image.metadata();
  const { data, info } = await image
    .resize({ width: Math.round(width * scale) })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

let sheets = 0;
for (const { width, light, dark } of views.values()) {
  const name = light.replace('-light', '').replace('.png', '');
  const { scale, columns } = layouts[width];
  const pages = await Promise.all([light, dark].map(file => load(file, scale)));
  const step = HEIGHT * columns;
  const count = Math.ceil(Math.max(...pages.map(page => page.height)) / step);
  for (let sheet = 0; sheet < count; sheet++) {
    const pieces = [];
    let left = 0;
    for (const page of pages) {
      for (let column = 0; column < columns; column++) {
        const top = sheet * step + column * HEIGHT;
        const height = Math.min(HEIGHT, page.height - top);
        if (height > 0) {
          const input = await sharp(page.data, { limitInputPixels: false })
            .extract({ left: 0, top, width: page.width, height })
            .toBuffer();
          pieces.push({ input, left, top: 0 });
        }
        left += page.width + GAP;
      }
    }
    await sharp({ create: { width: left - GAP, height: HEIGHT, channels: 3, background: '#f0f' } })
      .composite(pieces)
      .png()
      .toFile(resolve(output, `${name}-${sheet + 1}of${count}.png`));
    sheets++;
  }
}
console.log(`${files.length} captures on ${sheets} sheets, light on the left: ${output}`);

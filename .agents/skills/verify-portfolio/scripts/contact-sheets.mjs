// Lay a run's captures out as readable sheets, light beside dark, so all of them can be inspected.
import { mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const [captures, output] = process.argv.slice(2);
if (!captures?.startsWith('/') || !output?.startsWith('/') || process.argv.length !== 4)
  throw new Error('Usage: contact-sheets.mjs /absolute/captures /absolute/new-sheets-dir');

const HEIGHT = 1568;
const GAP = 8;
// Desktop pages shrink to fit side by side. Phone pages stay full size and wrap once per theme.
const layouts = { 1440: { scale: 0.544, columns: 1 }, 390: { scale: 1, columns: 2 } };

const files = readdirSync(captures).filter(file => file.endsWith('.png'));
const views = new Map();
for (const file of files) {
  const match = /^(1440|390)-(light|dark)-(.+)\.png$/.exec(file);
  if (!match) throw new Error(`Unexpected capture name: ${file}`);
  const [, width, theme, name] = match;
  const view = views.get(`${width}-${name}`) ?? { width, name };
  view[theme] = file;
  views.set(`${width}-${name}`, view);
}
const unpaired = [...views].filter(([, view]) => !view.light || !view.dark).map(([key]) => key);
if (!views.size || unpaired.length)
  throw new Error(
    `Every view needs a light and a dark capture: ${unpaired.join(', ') || 'none found'}`
  );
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
for (const { width, name, light, dark } of views.values()) {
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
      .toFile(resolve(output, `${width}-${name}-${sheet + 1}of${count}.png`));
    sheets++;
  }
}
console.log(`${files.length} captures on ${sheets} sheets, light on the left: ${output}`);

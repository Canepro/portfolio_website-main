#!/usr/bin/env node
// Open one case study from its card on the Work page and check its copy.
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const stop = message => {
  console.error(`${message}\nUsage: case-study.mjs ORIGIN SLUG NEW_OUTPUT_DIR EXPECT.json`);
  process.exit(2);
};
const [origin, slug, out, expectFile, ...extra] = process.argv.slice(2);
if (!expectFile || extra.length) stop('Four arguments are needed');
if (
  !/^(https:\/\/portfolio\.canepro\.me|https:\/\/deploy-preview-\d+--quirky-bell-385b8d\.netlify\.app|http:\/\/127\.0\.0\.1:\d+)$/.test(
    origin
  )
)
  stop('Use the live site, one of its deploy previews or literal HTTP loopback, with no path');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) stop('The slug is not valid');
const root = await realpath(fileURLToPath(new URL('../../../../', import.meta.url)));
if (!isAbsolute(out) || `${await realpath(dirname(out))}${sep}`.startsWith(`${root}${sep}`))
  stop('Save the proof in a new absolute folder outside the checkout');

// EXPECT.json: { "present": [text], "absent": [text], "links": { "label": "https://..." } }
const expected = JSON.parse(await readFile(expectFile, 'utf8'));
const texts = list => Array.isArray(list) && list.every(t => typeof t === 'string' && t.trim());
const { present, absent = [], links = {}, ...unknown } = expected ?? {};
if (Object.keys(unknown).length) stop(`Unknown keys: ${Object.keys(unknown).join(', ')}`);
if (!texts(present) || !present.length) stop('"present" needs at least one text');
if (!texts(absent)) stop('"absent" must be a list of texts');
if (
  !links ||
  typeof links !== 'object' ||
  Array.isArray(links) ||
  !Object.entries(links).every(
    ([label, href]) =>
      label.trim() && typeof href === 'string' && /^https?:/.test(href) && URL.canParse(href)
  )
)
  stop('"links" must map each label to a full address');
const plain = text => text.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
await mkdir(out); // Never overwrite an earlier run.

const browser = await chromium.launch();
const visit = async (width, theme) => {
  const failures = [];
  const context = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  // Read only: no contact messages, no page outside this site and no redirected page.
  await context.route('**/*', async route => {
    const request = route.request();
    const sameSite = new URL(request.url()).origin === origin;
    const page = request.isNavigationRequest() && !request.frame().parentFrame();
    if ((sameSite && !['GET', 'HEAD'].includes(request.method())) || (page && !sameSite))
      return route.abort();
    if (!page) return route.continue();
    try {
      const response = await route.fetch({ maxRedirects: 0 });
      if (response.status() < 300 || response.status() > 399)
        return await route.fulfill({ response });
      failures.push(`${new URL(request.url()).pathname} redirects`);
    } catch (error) {
      failures.push(`page request failed: ${String(error.message).split('\n')[0]}`);
    }
    return route.abort();
  });
  await context.addInitScript(
    ([site, value]) => {
      if (location.origin === site) localStorage.setItem('theme', value);
    },
    [origin, theme]
  );
  const page = await context.newPage();
  page.setDefaultTimeout(8_000);
  page.on('pageerror', error => failures.push(`browser error: ${error.message.slice(0, 200)}`));
  page.on('response', response => {
    const url = new URL(response.url());
    if (response.status() >= 400 && url.origin === origin)
      failures.push(`${url.pathname} returned ${response.status()}`);
  });
  try {
    const work = await page.goto(`${origin}/projects`, { waitUntil: 'load' });
    if (work?.status() !== 200 || page.url() !== `${origin}/projects`)
      throw new Error(`Work page returned ${work?.status()} at ${page.url()}`);
    // The theme button appears once the page responds to clicks.
    await page.getByRole('button', { name: /^Switch to (light|dark) mode$/ }).waitFor();
    const card = page.locator(`main a[href="/projects/${slug}"]:visible`).first();
    if (!(await card.count())) throw new Error(`no card for ${slug} on the Work page`);
    await card.scrollIntoViewIfNeeded();
    const cards = plain(await page.locator('main').innerText());
    await page.screenshot({ path: resolve(out, `${width}-${theme}-card.png`) });
    await card.click();
    await page.waitForURL(`${origin}/projects/${slug}`);
    await page.locator('main h1').waitFor();
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise(done => setTimeout(done, 50));
      }
      scrollTo(0, 0);
      const loaded = [...document.images].map(image => image.decode().catch(() => {}));
      await Promise.race([Promise.all(loaded), new Promise(done => setTimeout(done, 8_000))]);
    });
    await page.screenshot({ path: resolve(out, `${width}-${theme}-page.png`), fullPage: true });
    const seen = await page.evaluate(() => ({
      text: document.querySelector('main').innerText,
      links: [...document.querySelectorAll('main a')]
        .filter(a => a.checkVisibility())
        .map(a => [a.innerText, a.href]),
      dark: document.documentElement.classList.contains('dark'),
      overflow: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter(
        i => i.checkVisibility() && (!i.complete || !i.naturalWidth)
      ).length,
    }));
    const text = plain(seen.text);
    for (const want of present)
      if (!text.includes(plain(want))) failures.push(`missing text: ${want}`);
    for (const old of absent) {
      if (text.includes(plain(old))) failures.push(`old text on the page: ${old}`);
      if (cards.includes(plain(old))) failures.push(`old text on the Work page: ${old}`);
    }
    for (const [label, href] of Object.entries(links))
      if (
        !seen.links.some(
          link => plain(link[0]).trim() === plain(label).trim() && link[1] === new URL(href).href
        )
      )
        failures.push(`missing link: ${label} to ${href}`);
    if (seen.dark !== (theme === 'dark')) failures.push(`the ${theme} theme did not apply`);
    if (seen.overflow > 2) failures.push(`page is ${seen.overflow}px too wide`);
    if (seen.broken) failures.push(`${seen.broken} broken images`);
  } catch (error) {
    failures.push(`journey stopped: ${String(error.message).split('\n')[0]}`);
  }
  await context.close();
  return { width, theme, failures };
};
let visits;
try {
  visits = await Promise.all(
    [1440, 390].flatMap(width => ['dark', 'light'].map(theme => visit(width, theme)))
  );
} finally {
  await browser.close();
}
const result = {
  origin,
  slug,
  at: new Date().toISOString(),
  expected,
  ok: visits.every(v => !v.failures.length),
  visits,
};
await writeFile(resolve(out, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
for (const v of visits)
  console.log(
    `${v.failures.length ? 'FAIL' : 'PASS'} ${v.width} ${v.theme} ${v.failures.join('; ')}`
  );
process.exitCode = result.ok ? 0 : 1;

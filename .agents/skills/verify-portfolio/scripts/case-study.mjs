#!/usr/bin/env node
// Open one case study from its card on the Work page and check its copy.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const [base, slug, out, expectFile] = process.argv.slice(2);
if (!base || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '') || !out) {
  console.error('Usage: case-study.mjs ORIGIN SLUG NEW_OUTPUT_DIR [EXPECT.json]');
  process.exit(2);
}
const { origin } = new URL(base);
if (
  !/^(https:\/\/portfolio\.canepro\.me|https:\/\/deploy-preview-\d+--quirky-bell-385b8d\.netlify\.app|http:\/\/127\.0\.0\.1:\d+)$/.test(
    origin
  )
) {
  console.error('Use the live site, one of its deploy previews or literal HTTP loopback');
  process.exit(2);
}
// EXPECT.json: { "present": [text], "absent": [text], "links": { "label": "href" } }
const expected = expectFile ? JSON.parse(await readFile(expectFile, 'utf8')) : {};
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
  // Read only: no contact messages and no page outside this site.
  await context.route('**/*', route => {
    const request = route.request();
    const sameSite = new URL(request.url()).origin === origin;
    const page = request.isNavigationRequest() && !request.frame().parentFrame();
    return (sameSite && !['GET', 'HEAD'].includes(request.method())) || (page && !sameSite)
      ? route.abort()
      : route.continue();
  });
  await context.addInitScript(value => localStorage.setItem('theme', value), theme);
  const page = await context.newPage();
  page.setDefaultTimeout(8_000);
  page.on('pageerror', error => failures.push(`browser error: ${error.message.slice(0, 200)}`));
  try {
    const work = await page.goto(`${origin}/projects`, { waitUntil: 'load' });
    if (work?.status() !== 200) throw new Error(`Work page returned ${work?.status()}`);
    // The theme button appears once the page responds to clicks.
    await page.getByRole('button', { name: /^Switch to (light|dark) mode$/ }).waitFor();
    const card = page.locator(`main a[href="/projects/${slug}"]:visible`).first();
    if (!(await card.count())) throw new Error(`no card for ${slug} on the Work page`);
    await card.scrollIntoViewIfNeeded();
    const cards = plain(await page.locator('main').innerText());
    await page.screenshot({ path: resolve(out, `${width}-${theme}-card.png`) });
    await card.click();
    await page.waitForURL(`**/projects/${slug}`);
    await page.locator('main h1').waitFor();
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise(done => setTimeout(done, 50));
      }
      scrollTo(0, 0);
      await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
    });
    await page.screenshot({ path: resolve(out, `${width}-${theme}-page.png`), fullPage: true });
    const seen = await page.evaluate(() => ({
      text: document.querySelector('main').innerText,
      links: [...document.querySelectorAll('main a')].map(a => [a.innerText.trim(), a.href]),
      dark: document.documentElement.classList.contains('dark'),
      overflow: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter(i => i.getBoundingClientRect().width && !i.naturalWidth)
        .length,
    }));
    const text = plain(seen.text);
    for (const want of expected.present ?? [])
      if (!text.includes(plain(want))) failures.push(`missing text: ${want}`);
    for (const old of expected.absent ?? []) {
      if (text.includes(plain(old))) failures.push(`old text on the page: ${old}`);
      if (cards.includes(plain(old))) failures.push(`old text on the Work page: ${old}`);
    }
    for (const [label, href] of Object.entries(expected.links ?? {}))
      if (!seen.links.some(link => link[0] === label && link[1] === href))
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
const visits = await Promise.all(
  [1440, 390].flatMap(width => ['dark', 'light'].map(theme => visit(width, theme)))
);
await browser.close();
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

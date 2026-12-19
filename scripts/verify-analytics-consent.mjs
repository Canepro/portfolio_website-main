#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const repoDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function option(name, fallback = null) {
  const index = args.indexOf(name);
  return index < 0 ? fallback : (args[index + 1] ?? fallback);
}

const outDir = option('--output') ? resolve(option('--output')) : null;
const port = Number(option('--port', '3106'));
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('Use a valid unprivileged --port between 1024 and 65535');
}

if (outDir) await mkdir(outDir, { recursive: true });

function runCmd(cmd, cmdArgs, cwd, env) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, cmdArgs, { cwd, env, stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', chunk => {
      stderr += chunk;
    });
    child.on('exit', code => {
      if (code === 0) resolvePromise();
      else reject(new Error(`${cmd} ${cmdArgs.join(' ')} exited ${code}\n${stderr.slice(-1500)}`));
    });
  });
}

function assertPortFree(targetPort) {
  return new Promise((resolvePromise, reject) => {
    const probe = createServer();
    probe.unref();
    probe.once('error', error => {
      reject(
        new Error(`Port 127.0.0.1:${targetPort} is already in use (${error.code || error.message})`)
      );
    });
    probe.listen(targetPort, '127.0.0.1', () => {
      probe.close(closeError => {
        if (closeError) reject(closeError);
        else resolvePromise();
      });
    });
  });
}

async function waitForServer(url, child, timeoutMs = 30_000) {
  let exitFailure = null;
  const onExit = (code, signal) => {
    exitFailure = new Error(`Server exited before becoming ready (code=${code}, signal=${signal})`);
  };
  const onError = error => {
    exitFailure = error;
  };
  child.once('exit', onExit);
  child.once('error', onError);

  try {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (exitFailure) throw exitFailure;
      if (child.exitCode !== null) {
        throw new Error(`Server exited before becoming ready (code=${child.exitCode})`);
      }
      try {
        const res = await fetch(url);
        if (res.status === 200) {
          if (exitFailure || child.exitCode !== null) {
            throw exitFailure ?? new Error(`Server exited during startup (code=${child.exitCode})`);
          }
          return;
        }
      } catch {
        // retry until the server binds
      }
      await new Promise(r => setTimeout(r, 250));
    }
    throw new Error(`Timed out waiting for ${url}`);
  } finally {
    child.off('exit', onExit);
    child.off('error', onError);
  }
}

async function attachOriginProxy(context, gtagRequests) {
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === 'https://portfolio.canepro.me') {
      const localUrl = `http://127.0.0.1:${port}${url.pathname}${url.search}`;
      const headers = { ...req.headers() };
      delete headers.host;
      const response = await fetch(localUrl, {
        method: req.method(),
        headers,
        body: ['GET', 'HEAD'].includes(req.method()) ? undefined : req.postDataBuffer(),
        redirect: 'manual',
      });
      const body = Buffer.from(await response.arrayBuffer());
      const outHeaders = {};
      response.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'content-encoding' && key.toLowerCase() !== 'transfer-encoding') {
          outHeaders[key] = value;
        }
      });
      return route.fulfill({ status: response.status, headers: outHeaders, body });
    }
    if (url.hostname === 'www.googletagmanager.com') {
      gtagRequests.push(req.url());
      return route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: '/* stubbed gtag */',
      });
    }
    return route.abort();
  });
}

const captures = [];

async function captureSection(page, filename) {
  if (!outDir) return;
  await page.mouse.move(0, 0);
  const sec = page.locator('section[aria-label="Google Analytics"]');
  await sec.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const box = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    const analytics = document.querySelector('section[aria-label="Google Analytics"]');
    const fr = footer.getBoundingClientRect();
    const ar = analytics.getBoundingClientRect();
    const top = Math.max(0, Math.floor(fr.top));
    const bottom = Math.min(window.innerHeight, Math.ceil(ar.bottom));
    return { x: 0, y: top, width: window.innerWidth, height: Math.max(60, bottom - top) };
  });
  await page.screenshot({ path: resolve(outDir, filename), clip: box, animations: 'disabled' });
  captures.push(filename);
}

const buildEnv = {
  ...process.env,
  NEXT_PUBLIC_GA_ID: 'G-SMOKETEST1',
  NEXT_TELEMETRY_DISABLED: '1',
};

await assertPortFree(port);
await runCmd('bun', ['run', 'build'], repoDir, buildEnv);
await assertPortFree(port);

const server = spawn('bun', ['run', 'start', '-H', '127.0.0.1', '-p', String(port)], {
  cwd: repoDir,
  env: buildEnv,
  stdio: ['ignore', 'ignore', 'ignore'],
});

let browser;
const checks = [];

try {
  await waitForServer(`http://127.0.0.1:${port}/`, server);
  browser = await chromium.launch({ headless: true });

  // 1. Primary interactive flow, keyboard navigation, focus management, reload, and storage sync
  {
    const gtagRequests = [];
    const pageErrors = [];
    const consoleErrors = [];
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: 'dark',
      reducedMotion: 'reduce',
    });
    await attachOriginProxy(context, gtagRequests);
    const page = await context.newPage();
    page.on('pageerror', error => pageErrors.push(String(error)));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('https://portfolio.canepro.me/', { waitUntil: 'networkidle' });
    assert.equal(page.url(), 'https://portfolio.canepro.me/');
    assert.ok((await page.title()).includes('Vincent Mogah'));
    assert.equal(await page.locator('nextjs-portal').count(), 0);

    const sec = page.locator('section[aria-label="Google Analytics"]');
    await sec.waitFor({ state: 'visible' });
    assert.equal(gtagRequests.length, 0, 'No gtag request before opt-in');
    await captureSection(page, 'desktop-dark-1-undecided.png');

    await sec.getByRole('button', { name: 'Allow' }).click();
    await page.waitForTimeout(150);

    const changeBtn = sec.getByRole('button', { name: /Change/i });
    assert.ok(await changeBtn.isVisible(), 'Change button must appear after clicking Allow');
    assert.equal(await sec.getByRole('button', { name: 'Allow' }).count(), 0);
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics allowed. Saved.'
    );
    // Ensure status text is not duplicated in the accessibility tree / DOM
    assert.equal((await sec.textContent())?.trim(), 'Analytics allowed. Saved.Change');
    assert.ok(gtagRequests.length >= 1, 'gtag script must load after Allow');
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      'Change',
      'Focus must move to Change button after clicking Allow'
    );
    await captureSection(page, 'desktop-dark-2-after-allow.png');

    // Reload persists collapsed state without transient "Saved."
    await page.reload({ waitUntil: 'networkidle' });
    await sec.waitFor({ state: 'visible' });
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics allowed.'
    );
    assert.notEqual(
      await page.evaluate(() => document.activeElement?.tagName),
      'BUTTON',
      'Reload must not steal focus'
    );

    // Keyboard: focus Change, press Enter -> reopens editor, focuses active choice (Allow), shows Cancel
    await changeBtn.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    assert.equal(
      await sec.getByRole('button', { name: 'Allow' }).getAttribute('aria-pressed'),
      'true'
    );
    assert.equal(
      await sec.getByRole('button', { name: 'Decline' }).getAttribute('aria-pressed'),
      'false'
    );
    assert.ok(await sec.getByRole('button', { name: 'Cancel' }).isVisible());
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      'Allow',
      'Opening editor must focus the currently active choice'
    );
    await captureSection(page, 'desktop-dark-3-editing.png');

    // Escape closes editor without changing preference and returns focus to Change
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    assert.ok(await changeBtn.isVisible());
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Change');

    // Reopen and click Cancel -> closes editor without falsely claiming saved
    await changeBtn.click();
    await sec.getByRole('button', { name: 'Cancel' }).click();
    assert.ok(await changeBtn.isVisible());
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Change');
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics allowed.'
    );

    // Reopen and switch to Decline -> collapses, disables GA, persists across reload
    await changeBtn.click();
    await sec.getByRole('button', { name: 'Decline' }).click();
    await page.waitForTimeout(150);
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics declined. Saved.'
    );
    assert.equal(await page.evaluate(() => window['ga-disable-G-SMOKETEST1']), true);
    assert.equal(await page.evaluate(() => localStorage.getItem('portfolio-ga')), 'decline');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Change');
    await captureSection(page, 'desktop-dark-4-after-decline.png');

    const gtagBeforeReload = gtagRequests.length;
    await page.reload({ waitUntil: 'networkidle' });
    await sec.waitFor({ state: 'visible' });
    assert.equal(gtagRequests.length, gtagBeforeReload, 'No gtag request on reload when declined');
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics declined.'
    );

    // Cross-tab storage clear reopens undecided prompt
    await page.evaluate(() => {
      localStorage.removeItem('portfolio-ga');
      window.dispatchEvent(new StorageEvent('storage', { key: 'portfolio-ga', newValue: null }));
    });
    await page.waitForTimeout(100);
    assert.ok(await sec.getByRole('button', { name: 'Allow' }).isVisible());
    assert.equal(await sec.getByRole('button', { name: 'Cancel' }).count(), 0);

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    checks.push({ name: 'interactive-keyboard-and-sync', ok: true });
    await context.close();
  }

  // 2. Storage-blocked failure path (including bfcache pageshow preserving visit-only Decline over stale stored Allow)
  {
    const gtagRequests = [];
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: 'dark',
      reducedMotion: 'reduce',
    });
    await attachOriginProxy(context, gtagRequests);
    await context.addInitScript(() => {
      localStorage.setItem('portfolio-ga', 'allow');
      Storage.prototype.setItem = () => {
        throw new DOMException('Blocked', 'QuotaExceededError');
      };
    });
    const page = await context.newPage();
    await page.goto('https://portfolio.canepro.me/', { waitUntil: 'networkidle' });
    const sec = page.locator('section[aria-label="Google Analytics"]');
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics allowed.'
    );
    assert.ok(gtagRequests.length >= 1);

    await sec.getByRole('button', { name: /Change/i }).click();
    await sec.getByRole('button', { name: 'Decline' }).click();
    await page.waitForTimeout(100);
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics declined for this visit.'
    );
    assert.equal(await page.evaluate(() => window['ga-disable-G-SMOKETEST1']), true);

    // Simulated bfcache restore must keep the visit-only Decline instead of reading stale stored Allow
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await page.waitForTimeout(100);
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics declined for this visit.'
    );
    assert.equal(await page.evaluate(() => window['ga-disable-G-SMOKETEST1']), true);

    // Switching back to Allow while storage is blocked reports "for this visit."
    await sec.getByRole('button', { name: /Change/i }).click();
    await sec.getByRole('button', { name: 'Allow' }).click();
    await page.waitForTimeout(100);
    assert.equal(
      (await sec.locator('[role="status"]').textContent())?.trim(),
      'Analytics allowed for this visit.'
    );
    checks.push({ name: 'storage-failure-and-bfcache-preservation', ok: true });
    await context.close();
  }

  // 3. Responsive widths (320-1440px) & both themes, including single-row mobile collapsed layout
  {
    for (const theme of ['dark', 'light']) {
      for (const width of [320, 390, 768, 1024, 1440]) {
        const gtagRequests = [];
        const context = await browser.newContext({
          viewport: { width, height: 844 },
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        await attachOriginProxy(context, gtagRequests);
        const page = await context.newPage();
        await page.addInitScript(t => localStorage.setItem('theme', t), theme);
        await page.goto('https://portfolio.canepro.me/', { waitUntil: 'networkidle' });
        const sec = page.locator('section[aria-label="Google Analytics"]');
        await sec.waitFor({ state: 'visible' });

        const checkLayout = async stage => {
          const metrics = await page.evaluate(() => {
            const s = document.querySelector('section[aria-label="Google Analytics"]');
            const status = s.querySelector('[role="status"]');
            const statusRect = status?.getBoundingClientRect();
            const btns = [...s.querySelectorAll('button')].map(b => {
              const r = b.getBoundingClientRect();
              return {
                text: b.textContent.trim(),
                w: r.width,
                h: r.height,
                top: r.top,
                left: r.left,
                right: r.right,
              };
            });
            return {
              overflow: document.documentElement.scrollWidth - window.innerWidth,
              statusRect: statusRect ? { top: statusRect.top, height: statusRect.height } : null,
              btns,
            };
          });
          assert.ok(
            metrics.overflow <= 0,
            `Horizontal overflow ${metrics.overflow}px at ${width}px ${theme} (${stage})`
          );
          for (const b of metrics.btns) {
            assert.ok(
              b.h >= 44,
              `Button ${b.text} height ${b.h}px < 44px at ${width}px ${theme} (${stage})`
            );
            assert.ok(
              b.left >= 0 && b.right <= width + 1,
              `Button ${b.text} clipped at ${width}px ${theme} (${stage})`
            );
          }
          if (stage === 'collapsed' && width >= 390) {
            const change = metrics.btns[0];
            assert.ok(
              Math.abs(metrics.statusRect.top - change.top) < 20,
              `Collapsed status and Change wrapped onto separate rows at ${width}px ${theme}`
            );
          }
        };

        await checkLayout('undecided');
        if ((width === 390 || width === 1440) && theme === 'light') {
          await captureSection(page, `${width}-${theme}-undecided.png`);
        }
        await sec.getByRole('button', { name: 'Allow' }).click();
        await page.waitForTimeout(100);
        await checkLayout('collapsed');
        if (width === 320 || width === 390 || width === 1440) {
          await captureSection(page, `${width}-${theme}-collapsed.png`);
        }
        await sec.getByRole('button', { name: /Change/i }).click();
        await page.waitForTimeout(100);
        await checkLayout('editing');
        if (width === 390 && theme === 'dark') {
          await captureSection(page, `${width}-${theme}-editing.png`);
        }
        await context.close();
      }
    }
    checks.push({ name: 'responsive-widths-and-themes', ok: true });
  }

  const revision = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: repoDir,
    encoding: 'utf8',
  }).trim();
  const report = { ok: true, revision, port, checks, captures };
  if (outDir) {
    await writeFile(resolve(outDir, 'consent-report.json'), JSON.stringify(report, null, 2));
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
  await new Promise(r => setTimeout(r, 300));
  if (server.exitCode === null) server.kill('SIGKILL');
}

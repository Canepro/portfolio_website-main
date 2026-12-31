import assert from 'node:assert/strict';
import metrics from '../src/pages/api/metrics.js';
import contact from '../src/pages/api/contact.js';
import { getClientIp } from '../src/lib/client-ip.js';
import { portfolioMetrics } from '../src/lib/portfolio-metrics.js';

const site = 'https://portfolio.canepro.me';
for (const name of [
  'NEXT_PUBLIC_SITE_URL',
  'SITE_URL',
  'URL',
  'DEPLOY_PRIME_URL',
  'DEPLOY_URL',
  'NETLIFY_FORM_ORIGIN',
]) {
  delete process.env[name];
}

let sequence = 0;
async function call(method, body, headers = {}) {
  const res = {
    headers: new Headers(),
    setHeader(name, value) {
      this.headers.set(name, value);
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(value) {
      this.body = value;
    },
    send(value) {
      this.body = value;
    },
  };
  await metrics({ method, body, headers, socket: { remoteAddress: '127.0.0.1' } }, res);
  return res;
}
const host = 'portfolio.canepro.me';
const post = (headers, body = { metric_type: 'project_view' }) =>
  call('POST', body, { host, 'x-nf-client-connection-ip': '192.0.2.' + ++sequence, ...headers });

// Browser requests from the site itself are counted without any additional setting.
assert.equal((await post({ origin: site })).statusCode, 200);
assert.equal((await post({ referer: site + '/projects' })).statusCode, 200);
assert.equal((await post({ 'sec-fetch-site': 'same-origin' })).statusCode, 200);
assert.equal(
  (await post({ host: 'preview.example', origin: 'https://preview.example' })).statusCode,
  200
);
assert.equal(
  (await post({ host: 'internal.example', origin: 'https://portfolio.canepro.me' })).statusCode,
  200
);
process.env.SITE_URL = 'https://configured.example';
assert.equal(
  (await post({ host: 'internal.example', origin: 'https://configured.example' })).statusCode,
  200
);
delete process.env.SITE_URL;

for (const headers of [
  {},
  { origin: 'https://other.example' },
  { origin: 'null' },
  { origin: 'https://portfolio.canepro.me.other.example' },
  { origin: 'http://portfolio.canepro.me' },
  { referer: 'https://other.example/page' },
  { referer: 'not a url' },
  { 'sec-fetch-site': 'cross-site' },
  { 'sec-fetch-site': 'same-site' },
  { origin: 'https://other.example', referer: site + '/', 'sec-fetch-site': 'same-origin' },
  { origin: 'https://other.example', 'x-forwarded-host': 'other.example' },
]) {
  // The plain HTTP case depends on production rules.
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    assert.equal((await post(headers)).statusCode, 403, JSON.stringify(headers));
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
}

assert.equal((await post({ origin: site }, { metric_type: 'unknown' })).statusCode, 400);

const realNow = Date.now;
let now = realNow();
Date.now = () => now;
try {
  const limited = { host, origin: site, 'x-nf-client-connection-ip': '198.51.100.1' };
  for (let i = 0; i < 30; i++) {
    assert.equal((await call('POST', { metric_type: 'project_view' }, limited)).statusCode, 200);
  }
  const refused = await call('POST', { metric_type: 'project_view' }, limited);
  assert.equal(refused.statusCode, 429);
  assert.equal(refused.headers.get('Retry-After'), '60');
  assert.equal(
    (
      await call(
        'POST',
        { metric_type: 'project_view' },
        { ...limited, 'x-nf-client-connection-ip': '198.51.100.2' }
      )
    ).statusCode,
    200
  );
  assert.equal((await call('GET')).statusCode, 200);

  now += 60 * 1000;
  assert.equal((await call('POST', { metric_type: 'project_view' }, limited)).statusCode, 200);

  // Many different addresses keep working and drop the oldest entries.
  for (let i = 0; i < 1001; i++) {
    const res = await call(
      'POST',
      { metric_type: 'project_view' },
      {
        host,
        origin: site,
        'x-nf-client-connection-ip': '10.0.' + Math.floor(i / 250) + '.' + (i % 250),
      }
    );
    assert.equal(res.statusCode, 200);
  }
  for (let i = 0; i < 30; i++) {
    assert.equal((await call('POST', { metric_type: 'project_view' }, limited)).statusCode, 200);
  }
  assert.equal((await call('POST', { metric_type: 'project_view' }, limited)).statusCode, 429);
} finally {
  Date.now = realNow;
}

// A caller-supplied x-forwarded-for must not change the rate-limit bucket.
{
  const realNow = Date.now;
  let now = realNow() + 120 * 1000;
  Date.now = () => now;
  try {
    assert.equal(
      getClientIp({
        headers: {
          'x-nf-client-connection-ip': '198.51.100.50',
          'x-forwarded-for': '203.0.113.1',
        },
      }),
      '198.51.100.50'
    );
    for (const headers of [
      {},
      { 'x-forwarded-for': '203.0.113.2' },
      { 'x-nf-client-connection-ip': ' ' },
    ]) {
      assert.equal(getClientIp({ headers, socket: { remoteAddress: '192.0.2.200' } }), 'unknown');
    }

    const before = portfolioMetrics.unique_visitors.size;
    for (let i = 0; i < 30; i++) {
      const res = await call(
        'POST',
        { metric_type: 'page_view', metadata: { page: 'home' } },
        {
          host,
          origin: site,
          'x-nf-client-connection-ip': '198.51.100.50',
          'x-forwarded-for': '203.0.113.' + i,
        }
      );
      assert.equal(res.statusCode, 200);
    }
    assert.equal(
      (
        await call(
          'POST',
          { metric_type: 'page_view' },
          {
            host,
            origin: site,
            'x-nf-client-connection-ip': '198.51.100.50',
            'x-forwarded-for': '203.0.113.99',
          }
        )
      ).statusCode,
      429
    );

    // Without the Netlify header, all requests share the unknown bucket.
    for (let i = 0; i < 30; i++) {
      const res = await call(
        'POST',
        { metric_type: 'page_view' },
        { host, origin: site, 'x-forwarded-for': '203.0.113.' + i }
      );
      assert.equal(res.statusCode, 200);
    }
    assert.equal(
      (await call('POST', { metric_type: 'page_view' }, { host, origin: site })).statusCode,
      429
    );
    assert.equal(portfolioMetrics.unique_visitors.size, before + 2);
    assert.ok(portfolioMetrics.unique_visitors.has('198.51.100.50'));
    assert.ok(portfolioMetrics.unique_visitors.has('unknown'));

    async function contactStatus(headers) {
      const res = {
        status(code) {
          this.code = code;
          return this;
        },
        json(value) {
          this.body = value;
        },
      };
      // An invalid body stops before delivery but still counts toward the limit.
      await contact({ method: 'POST', headers, body: {} }, res);
      return res.code;
    }
    for (const base of [{ 'x-nf-client-connection-ip': '198.51.100.60' }, {}]) {
      for (let i = 0; i < 5; i++) {
        assert.equal(await contactStatus({ ...base, 'x-forwarded-for': '203.0.113.' + i }), 400);
      }
      assert.equal(await contactStatus({ ...base, 'x-forwarded-for': '203.0.113.99' }), 429);
    }
    assert.equal(await contactStatus({ 'x-nf-client-connection-ip': '198.51.100.61' }), 400);
  } finally {
    Date.now = realNow;
  }
}

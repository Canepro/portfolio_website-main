import assert from 'node:assert/strict';
import metrics from '../src/pages/api/metrics.js';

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
  call('POST', body, { host, 'x-forwarded-for': '192.0.2.' + ++sequence, ...headers });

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
  const limited = { host, origin: site, 'x-forwarded-for': '198.51.100.1, 203.0.113.9' };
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
        { ...limited, 'x-forwarded-for': '198.51.100.2' }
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
        'x-forwarded-for': '10.0.' + Math.floor(i / 250) + '.' + (i % 250),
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

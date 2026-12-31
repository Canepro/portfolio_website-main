import assert from 'node:assert/strict';
import contact from '../src/pages/api/contact.js';
import metrics from '../src/pages/api/metrics.js';
import { portfolioMetrics } from '../src/lib/portfolio-metrics.js';

const origin = 'https://portfolio-example.netlify.app';
const fields = {
  name: 'Portfolio check',
  email: 'visitor@example.com',
  message: 'Hello & thanks\nLine two',
};
const requests = [];
let sequence = 0;
async function submit(status, html = '', body = fields) {
  requests.length = 0;
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), ...options });
    return new Response(html, { status });
  };
  const res = {
    status(code) {
      this.code = code;
      return this;
    },
    json(value) {
      this.body = value;
    },
  };
  await contact(
    { method: 'POST', headers: { 'x-nf-client-connection-ip': '192.0.2.' + ++sequence }, body },
    res
  );
  return res;
}

const originalFetch = globalThis.fetch;
try {
  process.env.NETLIFY_FORM_ORIGIN = origin;
  delete process.env.CONTACT_SMTP_HOST;
  const invalid = await submit(200, '', { ...fields, email: 'invalid' });
  assert.equal(invalid.code, 400);
  assert.equal(requests.length, 0);
  assert.equal(portfolioMetrics.contact_form_submissions, 0);
  const result = await submit(200, 'Thank you');
  assert.equal(result.code, 200, 'A Netlify submission must work without a mail password');
  assert.equal(result.body.ok, true);
  const [submission] = requests;
  assert.equal(requests.length, 1, 'Contact metrics are counted without an HTTP request');
  assert.equal(portfolioMetrics.contact_form_submissions, 1);
  assert.equal(submission.url, origin + '/__forms.html');
  assert.equal(submission.method, 'POST');
  assert.deepEqual(Object.fromEntries(new URLSearchParams(submission.body)), {
    'form-name': 'portfolio-contact',
    ...fields,
  });
  let exported = '';
  await metrics(
    { method: 'GET', headers: {} },
    {
      setHeader() {},
      status() {
        return this;
      },
      send(value) {
        exported = value;
      },
    }
  );
  assert.match(exported, /^portfolio_engagement_metrics\{type="contact_submissions"\} 1$/m);
  assert.ok(!exported.includes(fields.email));

  for (const [code, body] of [
    [503, 'Unavailable'],
    [303, 'Redirect'],
    [200, '<form name="portfolio-contact" hidden>'],
  ]) {
    const failed = await submit(code, body);
    assert.ok(failed.code >= 500);
    assert.equal(requests.length, 1, 'Never retry an uncertain delivery or count it as accepted');
  }
  assert.equal(portfolioMetrics.contact_form_submissions, 1);

  // A metrics failure must not make anyone resend an accepted message.
  Object.defineProperty(portfolioMetrics, 'last_updated', {
    configurable: true,
    get: () => 0,
    set() {
      throw new Error('Metrics unavailable');
    },
  });
  const warnings = console.warn;
  console.warn = () => {};
  try {
    assert.equal((await submit(200, 'Thank you')).code, 200);
  } finally {
    console.warn = warnings;
  }

  process.env.NETLIFY_FORM_ORIGIN = 'http://portfolio-example.netlify.app';
  assert.equal((await submit(200)).code, 502);
  assert.equal(requests.length, 0);
  delete process.env.NETLIFY_FORM_ORIGIN;
  assert.equal((await submit(200)).code, 502);
  assert.equal(requests.length, 0);
} finally {
  globalThis.fetch = originalFetch;
}

import assert from 'node:assert/strict';
import contact from '../src/pages/api/contact.js';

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
    if (new URL(url).pathname === '/api/metrics') throw new Error('Metrics offline');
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
    { method: 'POST', headers: { 'x-forwarded-for': '192.0.2.' + ++sequence }, body },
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
  // A metrics outage must not make anyone resend an accepted message.
  const result = await submit(200, 'Thank you');
  assert.equal(result.code, 200, 'A Netlify submission must work without a mail password');
  assert.equal(result.body.ok, true);
  const [submission, metric] = requests;
  assert.equal(submission.url, origin + '/__forms.html');
  assert.equal(submission.method, 'POST');
  assert.deepEqual(Object.fromEntries(new URLSearchParams(submission.body)), {
    'form-name': 'portfolio-contact',
    ...fields,
  });
  assert.equal(JSON.parse(metric.body).metric_type, 'contact_submission');
  assert.ok(!String(metric.body).includes(fields.email));

  for (const [code, body] of [
    [503, 'Unavailable'],
    [303, 'Redirect'],
    [200, '<form name="portfolio-contact" hidden>'],
  ]) {
    const failed = await submit(code, body);
    assert.ok(failed.code >= 500);
    assert.equal(requests.length, 1, 'Never retry an uncertain delivery or count it as accepted');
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

import assert from 'node:assert/strict';
import contact from '../src/pages/api/contact.js';

const origin = 'https://portfolio-example.netlify.app';
const fields = {
  name: 'Portfolio check',
  email: 'visitor@example.com',
  message: 'Hello & thanks\nLine two',
};
const requests = [];
async function submit(status, html = '') {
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
  await contact({ method: 'POST', headers: {}, body: fields }, res);
  return res;
}

const originalFetch = globalThis.fetch;
try {
  process.env.NETLIFY_FORM_ORIGIN = origin;
  delete process.env.CONTACT_SMTP_HOST;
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
    [200, '<form name="portfolio-contact" hidden>'],
  ]) {
    const failed = await submit(code, body);
    assert.ok(failed.code >= 500);
    assert.equal(requests.length, 1, 'Never retry an uncertain delivery or count it as accepted');
  }
} finally {
  globalThis.fetch = originalFetch;
}

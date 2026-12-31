import assert from 'node:assert/strict';
import metrics from '../src/pages/api/metrics.js';

// Exercise the same process for both requests. A new function instance starts at zero.
async function request(method, body) {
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
  await metrics(
    {
      method,
      body,
      headers: { 'x-nf-client-connection-ip': '127.0.0.1', origin: 'https://portfolio.canepro.me' },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  return res;
}

await request('POST', { metric_type: 'project_view' });
const scrape = await request('GET');
assert.match(scrape.headers.get('Content-Type'), /^text\/plain/);
assert.match(scrape.body, /^portfolio_engagement_metrics\{type="project_views"\} 1$/m);
assert.doesNotMatch(scrape.body, /^(?:ga4_|# Error fetching GA4 metrics)/m);

for (const load_time of [1250, 750, 4000, -1, '200', 0]) {
  await request('POST', { metric_type: 'performance_update', metadata: { load_time } });
}
const timing = await request('GET');
assert.match(timing.body, /^portfolio_performance_metrics\{type="avg_page_load_time_ms"\} 2000$/m);

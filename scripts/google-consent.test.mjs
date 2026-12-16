// Exercise the production queue without loading Google's tag or sending data off site.
import assert from 'node:assert/strict';

process.env.NEXT_PUBLIC_GA_ID = 'G-DELIVERYTEST';
globalThis.location = new URL('https://portfolio.canepro.me/contact?name=private#secret');
globalThis.window = { location };
const expired = [];
globalThis.document = {
  referrer: 'https://example.org/private?name=secret',
  set cookie(value) {
    expired.push(value);
  },
};
const local = [];
const timings = [];
globalThis.fetch = async (url, request) => {
  assert.equal(url, '/api/metrics');
  const { metric_type, metadata } = JSON.parse(request.body);
  local.push(metric_type);
  if (metric_type === 'performance_update') timings.push(metadata.load_time);
  return new Response(null, { status: 204 });
};
const { setGoogleConsent } = await import('../src/lib/google-analytics.ts');
const { analytics } = await import('../src/lib/analytics.ts');
const visit = () => analytics.trackPageView(location.pathname, 'Portfolio');
visit();
assert.equal(window.dataLayer, undefined);
setGoogleConsent(true);
visit();
visit();
analytics.trackContactSubmission();
location.pathname = '/projects';
visit();
setGoogleConsent(false);
location.pathname = '/blog';
visit();
analytics.trackContactSubmission();

const calls = window.dataLayer.map(args => Array.from(args));
const events = calls.filter(([kind]) => kind === 'event');
assert.deepEqual(
  events.map(([, name]) => name),
  ['page_view', 'contact_submission', 'page_view']
);
assert.equal(events[0][2].page_referrer, 'https://example.org');
assert.equal(events.at(-1)[2].page_location, 'https://portfolio.canepro.me/projects');
assert.equal(calls.find(([kind]) => kind === 'config')[2].send_page_view, false);
assert.equal(
  calls.filter(([kind]) => kind === 'set').at(-1)[1].page_location,
  'https://portfolio.canepro.me/projects'
);
assert.equal(window['ga-disable-G-DELIVERYTEST'], true);
assert.equal(expired.length, 2);
assert.doesNotMatch(JSON.stringify(calls), /private|secret/);
assert.deepEqual(local, ['page_view', 'page_view', 'page_view']);

// A 10 ms load handler on a 1,250 ms page should report 1,250 ms.
const navigation = { startTime: 0, loadEventStart: 1240, loadEventEnd: 0 };
window.performance = { getEntriesByType: () => [navigation] };
analytics.trackPerformanceMetrics();
assert.deepEqual(timings, []);
navigation.loadEventEnd = 1250;
analytics.trackPerformanceMetrics();
assert.deepEqual(timings, [1250]);

import { portfolioMetrics } from '../../lib/portfolio-metrics.js';

// Helper to convert metrics to Prometheus format
function toPrometheusFormat(metrics) {
  const lines = [
    '# Counters reset when this instance restarts. View GA4 reports in Google Analytics.',
  ];

  // Add help and type comments for key metrics
  lines.push('# HELP portfolio_page_views_total Total number of page views');
  lines.push('# TYPE portfolio_page_views_total counter');
  lines.push(`portfolio_page_views_total ${metrics.page_views_total}`);
  lines.push('');

  lines.push('# HELP portfolio_page_views Page views by page type');
  lines.push('# TYPE portfolio_page_views counter');
  lines.push(`portfolio_page_views{page="home"} ${metrics.page_views_home}`);
  lines.push(`portfolio_page_views{page="projects"} ${metrics.page_views_projects}`);
  lines.push(`portfolio_page_views{page="contact"} ${metrics.page_views_contact}`);
  lines.push('');

  lines.push('# HELP portfolio_demo_clicks_total Total demo button clicks');
  lines.push('# TYPE portfolio_demo_clicks_total counter');
  lines.push(`portfolio_demo_clicks_total ${metrics.demo_clicks_total}`);
  lines.push('');

  lines.push('# HELP portfolio_demo_clicks Demo clicks by type');
  lines.push('# TYPE portfolio_demo_clicks counter');
  lines.push(`portfolio_demo_clicks{demo_type="chat"} ${metrics.demo_clicks_chat}`);
  lines.push(`portfolio_demo_clicks{demo_type="dashboard"} ${metrics.demo_clicks_dashboard}`);
  lines.push('');

  lines.push('# HELP portfolio_engagement_metrics Various engagement metrics');
  lines.push('# TYPE portfolio_engagement_metrics counter');
  lines.push(
    `portfolio_engagement_metrics{type="contact_submissions"} ${metrics.contact_form_submissions}`
  );
  lines.push(`portfolio_engagement_metrics{type="project_views"} ${metrics.project_views_total}`);
  lines.push('');

  lines.push('# HELP portfolio_performance_metrics Performance metrics');
  lines.push('# TYPE portfolio_performance_metrics gauge');
  lines.push(
    `portfolio_performance_metrics{type="avg_page_load_time_ms"} ${metrics.avg_page_load_time}`
  );
  lines.push(`portfolio_performance_metrics{type="bounce_rate_percent"} ${metrics.bounce_rate}`);
  lines.push('');

  lines.push('# HELP portfolio_visitors_unique Unique visitors count');
  lines.push('# TYPE portfolio_visitors_unique gauge');
  lines.push(`portfolio_visitors_unique ${metrics.unique_visitors.size}`);
  lines.push('');

  lines.push('# HELP portfolio_active_users Currently active users');
  lines.push('# TYPE portfolio_active_users gauge');
  lines.push(`portfolio_active_users ${metrics.current_active_users}`);
  lines.push('');

  lines.push('# HELP portfolio_last_updated_timestamp Unix timestamp of last metrics update');
  lines.push('# TYPE portfolio_last_updated_timestamp gauge');
  lines.push(`portfolio_last_updated_timestamp ${metrics.last_updated}`);

  return lines.join('\n') + '\n';
}

// Only pages served by this site itself may send metric updates.
function parseOrigin(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function matchesSite(url, headers) {
  const configured = [
    'https://portfolio.canepro.me',
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.DEPLOY_URL,
    process.env.NETLIFY_FORM_ORIGIN,
  ];
  if (configured.some(value => parseOrigin(value)?.origin === url.origin)) return true;

  // Use the Host header, never x-forwarded-host. This covers deploy previews and local runs.
  const host = headers.host;
  if (typeof host !== 'string' || !host) return false;
  const target = parseOrigin(url.protocol + '//' + host);
  if (!target || target.pathname !== '/' || target.search || target.hash) return false;
  if (url.protocol === 'http:' && process.env.NODE_ENV === 'production') {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return false;
  }
  return target.host === url.host;
}

function isSameOrigin(req) {
  const headers = req.headers || {};
  if (headers.origin !== undefined) {
    const url = parseOrigin(headers.origin);
    return Boolean(url) && url.origin === headers.origin && matchesSite(url, headers);
  }
  if (headers.referer !== undefined) {
    const url = parseOrigin(headers.referer);
    return Boolean(url) && matchesSite(url, headers);
  }
  return headers['sec-fetch-site'] === 'same-origin';
}

// Per instance, like the counters themselves. Resets when the instance restarts.
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_MAX_ENTRIES = 1000;
const requestLog = new Map();

function clientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)
    ?.toString()
    .split(',')[0]
    .trim();
  return first || req.socket?.remoteAddress || req.connection?.remoteAddress || 'unknown';
}

function rateLimitRetryAfter(ip) {
  const now = Date.now();
  const entry = requestLog.get(ip);
  if (entry && now < entry.resetAt) {
    if (entry.count >= RATE_LIMIT_MAX) {
      return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    }
    entry.count++;
    return 0;
  }

  if (entry) requestLog.delete(ip);
  // Entries are inserted in the order their windows end.
  while (requestLog.size >= RATE_LIMIT_MAX_ENTRIES) {
    requestLog.delete(requestLog.keys().next().value);
  }
  requestLog.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  return 0;
}

export default async function handler(req, res) {
  const { method } = req;

  switch (method) {
    case 'GET':
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).send(toPrometheusFormat(portfolioMetrics));
      break;

    case 'POST':
      if (!isSameOrigin(req)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      {
        const retryAfter = rateLimitRetryAfter(clientIp(req));
        if (retryAfter) {
          res.setHeader('Retry-After', String(retryAfter));
          return res.status(429).json({ error: 'Too many requests' });
        }
      }
      // Accept metric updates from client-side tracking
      try {
        const { metric_type, metric_value, metadata = {} } = req.body;
        const clientIP =
          req.headers['x-forwarded-for'] ||
          req.connection.remoteAddress ||
          req.socket.remoteAddress;

        // Update metrics based on type
        switch (metric_type) {
          case 'page_view':
            portfolioMetrics.page_views_total++;
            portfolioMetrics.unique_visitors.add(clientIP);

            // Track by page type
            const page = metadata.page || 'unknown';
            if (page === 'home') portfolioMetrics.page_views_home++;
            else if (page === 'projects') portfolioMetrics.page_views_projects++;
            else if (page === 'contact') portfolioMetrics.page_views_contact++;
            break;

          case 'demo_click':
            portfolioMetrics.demo_clicks_total++;
            const demoType = metadata.demo_type || 'unknown';
            if (demoType === 'chat') portfolioMetrics.demo_clicks_chat++;
            else if (demoType === 'dashboard') portfolioMetrics.demo_clicks_dashboard++;
            break;

          case 'contact_submission':
            portfolioMetrics.contact_form_submissions++;
            break;

          case 'project_view':
            portfolioMetrics.project_views_total++;
            break;

          case 'performance_update':
            if (Number.isFinite(metadata.load_time) && metadata.load_time > 0) {
              portfolioMetrics.page_load_samples++;
              portfolioMetrics.avg_page_load_time +=
                (metadata.load_time - portfolioMetrics.avg_page_load_time) /
                portfolioMetrics.page_load_samples;
            }
            if (metadata.bounce_rate !== undefined) {
              portfolioMetrics.bounce_rate = metadata.bounce_rate;
            }
            break;

          case 'active_users_update':
            portfolioMetrics.current_active_users = metric_value || 0;
            break;

          default:
            return res.status(400).json({ error: 'Unknown metric type' });
        }

        // Update last updated timestamp
        portfolioMetrics.last_updated = Date.now();

        res.status(200).json({
          success: true,
          message: 'Metric updated successfully',
          current_metrics: {
            page_views_total: portfolioMetrics.page_views_total,
            demo_clicks_total: portfolioMetrics.demo_clicks_total,
            unique_visitors: portfolioMetrics.unique_visitors.size,
          },
        });
      } catch (error) {
        console.error('Error updating metrics:', error);
        res.status(500).json({ error: 'Failed to update metrics' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
      break;
  }
}

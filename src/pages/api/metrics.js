import { timingSafeEqual } from 'node:crypto';

// The public exporter counts events in this function instance only.
// Google Analytics collects browser events separately and keeps reports private.
const portfolioMetrics = {
  // ========================================
  // PAGE VIEW METRICS
  // ========================================
  page_views_total: 0, // Total site visits across all pages
  page_views_home: 0, // Home page specific visits
  page_views_projects: 0, // Projects page visits
  page_views_contact: 0, // Contact page visits

  // ========================================
  // PORTFOLIO DEMONSTRATION ENGAGEMENT
  // ========================================
  demo_clicks_total: 0, // Total clicks on live demo buttons
  demo_clicks_chat: 0, // Clicks on chat/demo buttons (sandbox links may vary)
  demo_clicks_dashboard: 0, // Clicks on monitoring dashboard demo

  // ========================================
  // BUSINESS CONVERSION METRICS
  // ========================================
  contact_form_submissions: 0, // Lead generation through contact form
  project_views_total: 0, // Individual project detail page views

  // ========================================
  // PERFORMANCE & USER EXPERIENCE
  // ========================================
  page_load_samples: 0,
  avg_page_load_time: 0, // Average page load time in milliseconds
  bounce_rate: 0, // Percentage of single-page sessions

  // ========================================
  // VISITOR ANALYTICS
  // ========================================
  unique_visitors: new Set(), // Unique IP addresses (privacy-conscious tracking)
  current_active_users: 0, // Real-time active user count

  // ========================================
  // SYSTEM METADATA
  // ========================================
  last_updated: Date.now(), // Unix timestamp of last metrics update
};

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

// POST is for server-side callers only. They send the METRICS_POST_SECRET value
// in the x-metrics-secret header. With no secret configured, POST is refused.
function postAllowed(req) {
  const expected = process.env.METRICS_POST_SECRET || '';
  const given = req.headers['x-metrics-secret'];
  if (!expected || typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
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
      if (!postAllowed(req)) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      // Accept metric updates from server-side callers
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

// The public exporter counts events in this function instance only.
// Google Analytics collects browser events separately and keeps reports private.
const initialMetrics = {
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

// Next.js bundles each API route separately; keep one set of counters per process.
const key = Symbol.for('portfolio-website.metrics');
export const portfolioMetrics = (globalThis[key] ??= initialMetrics);

export function recordContactSubmission() {
  portfolioMetrics.contact_form_submissions++;
  portfolioMetrics.last_updated = Date.now();
}

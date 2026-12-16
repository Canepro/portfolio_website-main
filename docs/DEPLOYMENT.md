# Deployment Guide

> Comprehensive deployment guide for the portfolio website

## 📋 Overview

This portfolio website is deployed on **Netlify** with automatic deployments from the main branch. It uses Netlify's Next.js runtime (serverless functions + edge) to support dynamic features like the contact API route and server-rendered sitemap.

Notes:

- **Production**: deploys from `main`
- **Pull requests**: use Netlify Deploy Previews for review/QA

## 🚀 Quick Deploy

### Netlify (Recommended)

1. **Connect Repository**
   - Fork or connect your GitHub repository to Netlify
   - Enable automatic deployments from the main branch

2. **Configure Build Settings**

   ```bash
   Build command: bun run build
   Publish directory: .next (auto-managed by Next.js runtime)
   Node version: 22.23.4
   Bun version: 1.3.5 (pinned via `BUN_VERSION` and `bun.lock`)
   ```

3. **Set Environment Variables** (see Configuration section below)

4. **Deploy**
   - Netlify will automatically build and deploy your site
   - Custom domain can be configured in Site Settings

### Alternative: Manual Deployment

```bash
# Build the project
bun run build

# Deploy to your preferred platform
# (Vercel, Railway, DigitalOcean, etc.)
```

### Docker / Podman (Optional)

If you want to run the production build in a container:

```bash
# Build image
docker build -t portfolio:test .

# Run container
docker run --rm -p 3000:3000 --name portfolio-test localhost/portfolio:test
```

Notes:

- This repo’s `Dockerfile` uses **Bun** (`docker.io/oven/bun:1.3.5-alpine`) and runs as a **non-root** user.
- If you build with **Podman** in OCI format, Docker `HEALTHCHECK` metadata may be ignored. Use Docker format if you want healthchecks preserved: `podman build --format docker -t portfolio:test .`

## ⚙️ Configuration

### Environment Variables

Configure these in your deployment platform's environment settings:

#### Contact form

On Netlify, enable form detection before deploying. The build uses Netlify's own deploy URL for the static form in `public/__forms.html`. After deployment, check that `portfolio-contact` is listed in Forms. Set up one email notification for verified submissions to this form and confirm the recipient. Keep the direct email link on the contact page.

For a separate host, set the SMTP variables below. The service uses one delivery method per request. It never retries a Netlify submission by email.

```bash
# SMTP Configuration
CONTACT_SMTP_HOST=your-smtp-provider.com
CONTACT_SMTP_PORT=587                    # 587 for TLS, 465 for SSL
CONTACT_SMTP_USER=your-username
CONTACT_SMTP_PASS=your-password
CONTACT_TO=recipient@example.com         # Fallback recipient
```

#### Optional Features

```bash
# Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX          # Google Analytics

# Set the measurement ID in the production build context only.
# The public metrics endpoint needs no Google credentials.

# GitHub API (increases rate limits)
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

### Netlify Configuration

Create a `netlify.toml` file in your project root:

```toml
[build]
  command = "bun run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "22.23.4"
  BUN_VERSION = "1.3.5"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## 🔧 Build Process

### TypeScript Compilation

The build process includes comprehensive type checking:

```bash
# Type checking (runs automatically during build)
bun run typecheck

# Production build
bun run build

# Verify build output
bun run start
```

### Build Verification

| Check      | Command             | Expected Result            |
| ---------- | ------------------- | -------------------------- |
| TypeScript | `bun run typecheck` | No errors                  |
| Build      | `bun run build`     | Success with 18 pages      |
| Production | `bun run start`     | Server starts on port 3000 |

## 🐛 Troubleshooting

### Common Issues

#### Contact form errors

Check the deployment and Forms inbox first, including spam. If a submission is present but the notification is missing, check the recipient and form selection. Avoid resubmitting the same message. If the service returns an error the visitor can still copy the message and use the email link.

Run `bun run test:delivery` for offline delivery and reporting checks. The normal UI sweep never sends a message. Verify real delivery separately with one labelled submission and match it in both Forms and the receiving mailbox. On other hosts, check the SMTP configuration and the redacted error category in function logs.

#### Build Failures

**Problem**: TypeScript compilation errors

**Solutions**:

1. Run `bun run typecheck` to identify type errors
2. Check for missing type definitions in `src/types/`
3. Verify all components have proper interfaces
4. Ensure styled components have typed props

**Problem**: Next.js build fails

**Solutions**:

1. Clear cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && bun install`
3. Check for syntax errors in pages
4. Verify all imports are correctly typed

#### Development Issues

**Problem**: Port conflicts

**Solutions**:

```bash
# Use alternative port
bun run dev:3001

# Kill existing processes (macOS/Linux)
pkill -f node

# Kill existing processes (Windows)
taskkill /f /im node.exe

# Check port usage
netstat -tulpn | grep :3000
```

**Problem**: React hook warnings

**Status**: ✅ **Fixed** - Complete TypeScript migration resolved all hook warnings

#### Metrics Integration Issues

**Problem**: `/api/metrics` endpoint returns empty or error

**Solutions**:

1. Check that the metrics API is deployed and accessible
2. Verify environment variables are set correctly
3. Test the endpoint directly: `curl https://portfolio.canepro.me/api/metrics`
4. Check server logs for API errors

**Debug Steps**:

```bash
# Test metrics endpoint locally
curl http://localhost:3000/api/metrics

# Check if analytics tracking is working
# Open browser dev tools → Network → Look for POST requests to /api/metrics

# Check Google Analytics separately in the web stream’s Realtime report.

```

**Problem**: Grafana not showing portfolio metrics

**Solutions**:

1. Verify Grafana can reach the portfolio metrics endpoint
2. Check Prometheus configuration and scraping
3. Ensure correct metric names in Grafana queries
4. Verify the metrics endpoint returns valid Prometheus format

**Problem**: Demo click tracking not working

**Solutions**:

1. Check browser console for JavaScript errors
2. After opting in, verify a page view in Google Analytics Realtime
3. Test with browser dev tools → Network tab
4. Ensure demo buttons have correct click handlers

**Google Analytics** needs a production build with `NEXT_PUBLIC_GA_ID` and a visitor who selects Allow at the bottom of the page. Check the [measurement settings](./PORTFOLIO_METRICS_SETUP.md) and the Realtime report. The public endpoint only reports events seen by that running function.

### Performance Issues

**Problem**: Slow build times

**Solutions**:

1. Enable Next.js SWC compiler (enabled by default)
2. Use `bun run build` instead of `bun run dev` for production testing
3. Consider incremental builds for large projects

## 📊 Monitoring

### Build Monitoring

- **Netlify Build Logs**: Check for TypeScript and build errors
- **Deploy Previews**: Test changes before merging to main
- **Build Time**: Monitor for increases in build duration

### Runtime Monitoring

- **Google Analytics**: Track user engagement (if configured)
- **Portfolio Metrics API**: Custom Prometheus exporter at `/api/metrics`
- **Grafana Integration**: Real-time portfolio metrics dashboard
- **Core Web Vitals**: Monitor performance metrics
- **Demo Click Tracking**: Track engagement with live demos
- **Contact Form Analytics**: Monitor form submission rates
- **Error Tracking**: Monitor for JavaScript errors in production

#### Portfolio Metrics Endpoint

The portfolio now includes a comprehensive metrics endpoint that serves data in Prometheus format:

**Endpoint**: `https://portfolio.canepro.me/api/metrics`

**Metrics Available**:

- Page views (total and by page type)
- Demo button clicks (chat and dashboard)
- Contact form submissions
- Project detail page views
- Performance metrics (page load time, bounce rate)
- Unique visitors and active users
- Process-local counts that reset on cold starts

**Usage with Prometheus**:

```yaml
# Add to prometheus.yml
scrape_configs:
  - job_name: 'portfolio-metrics'
    static_configs:
      - targets: ['portfolio.canepro.me']
    metrics_path: '/api/metrics'
    scrape_interval: 30s
```

### Performance Benchmarks

| Metric                  | Target | Current |
| ----------------------- | ------ | ------- |
| First Contentful Paint  | < 1.5s | ✅      |
| Time to Interactive     | < 3.5s | ✅      |
| Cumulative Layout Shift | < 0.1  | ✅      |
| Lighthouse Score        | > 95   | ✅      |

## 🔄 Rollback Procedures

### Immediate Rollback

1. **Netlify Dashboard**
   - Navigate to "Deploys"
   - Click "Publish deploy" on previous stable version

2. **Git Rollback**
   ```bash
   # Revert to previous commit
   git revert HEAD
   git push origin main
   ```

### Fix and Redeploy

1. Create hotfix branch

   ```bash
   git checkout -b hotfix/issue-description
   ```

2. Apply fixes and verify

   ```bash
   bun run build
   bun run start
   ```

3. Deploy
   ```bash
   git push origin hotfix/issue-description
   # Create PR and merge to main
   ```

## 📋 Production Checklist

Before deploying to production:

- [ ] **TypeScript Compilation**: `bun run typecheck` passes
- [ ] **Build Success**: `bun run build` completes without errors
- [ ] **All Pages Generate**: 18 pages build successfully
- [ ] **Environment Variables**: All required env vars configured
- [ ] **Contact Form**: Confirm receipt in Forms and the notification inbox
- [ ] **Performance**: Lighthouse score > 90
- [ ] **Accessibility**: No accessibility violations
- [ ] **SEO**: Meta tags and structured data present
- [ ] **Links**: All internal/external links working
- [ ] **Images**: All project images loading correctly

## 🛠️ Development Environment

### Local Setup

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build for production
bun run build

# Start production server
bun run start
```

### TypeScript Development

- **IntelliSense**: Full TypeScript support in VS Code
- **Type Checking**: Real-time error detection
- **Auto-completion**: Enhanced developer experience

### Styling (Tailwind + CSS variables)

- **Theme tokens**: `GlobalStyles.css` and `globals.css` (sky accent, dark charcoal base)
- **UI primitives**: CVA variants in `src/components/ui/*`
- **Layout**: Shared page structure in `src/components/layout/*`

## 📞 Support

### Getting Help

1. **Check Documentation**: Review this guide and other docs
2. **Build Logs**: Check Netlify build logs for specific errors
3. **Local Testing**: Verify TypeScript compilation passes locally
4. **GitHub Issues**: Open issue with reproduction steps

### Useful Commands

```bash
# Type checking
bun run typecheck

# Production build
bun run build

# Local production test
bun run start

# Clear cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules && bun install
```

---

## 📊 Grafana Dashboard Setup

> **📋 For complete step-by-step setup instructions, see: [`PORTFOLIO_METRICS_SETUP.md`](./PORTFOLIO_METRICS_SETUP.md)**

### Portfolio Metrics Dashboard

The portfolio includes a comprehensive metrics collection system that integrates with Grafana for real-time monitoring and meta-demonstration of DevOps skills.

#### Grafana Configuration

**Target Instance**: `https://canepro.grafana.net/`

#### Dashboard Panels Recommendations

**Panel 1. Page views by page type**

```promql
portfolio_page_views
```

These counters can reset or vary between function instances. Use GA4 for reports on consenting visitors.

**Panel 2: Daily Engagement Metrics**

```promql
# Page views in the current instance
portfolio_page_views_total

# Query: Demo clicks today
sum(portfolio_demo_clicks)

# Panel Type: Time series
# Display: Both metrics on same chart
```

**Panel 3: Demo Performance**

```promql
# Query: Demo clicks by type
portfolio_demo_clicks{demo_type="chat"}
portfolio_demo_clicks{demo_type="dashboard"}

# Panel Type: Bar chart
# Display: Demo engagement comparison
```

**Panel 4. Local page load time**

```promql
portfolio_performance_metrics{type="avg_page_load_time_ms"}
```

#### Prometheus Scraping Configuration

Add to your `prometheus.yml`:

```yaml
global:
  scrape_interval: 30s
  evaluation_interval: 30s

scrape_configs:
  - job_name: 'portfolio-metrics'
    static_configs:
      - targets: ['portfolio.canepro.me']
    metrics_path: '/api/metrics'
    scrape_interval: 30s
    scrape_timeout: 10s

  # Add other existing jobs here...
```

#### Sample Grafana Queries

**Total Portfolio Engagement**:

```promql
sum(portfolio_page_views_total) +
sum(portfolio_demo_clicks_total) +
sum(portfolio_engagement_metrics{type="contact_submissions"})
```

**User Journey Funnel**:

```promql
# Home page visits
portfolio_page_views{page="home"}

# Project page visits
portfolio_page_views{page="projects"}

# Demo interactions
sum(portfolio_demo_clicks)

# Contact submissions
portfolio_engagement_metrics{type="contact_submissions"}
```

**Performance SLA Monitoring**:

```promql
# Page load time SLA (< 3 seconds)
(portfolio_performance_metrics{type="avg_page_load_time_ms"} < 3000) * 100

# Uptime monitoring (if external monitoring added)
up{job="portfolio-metrics"} * 100
```

#### Dashboard Variables

Create dashboard variables for dynamic filtering:

```bash
# Variable: time_range
# Type: Interval
# Values: 5m,15m,1h,6h,24h,7d

# Variable: page_filter
# Type: Query
# Query: label_values(portfolio_page_views, page)

# Variable: demo_type
# Type: Query
# Query: label_values(portfolio_demo_clicks, demo_type)
```

#### Alerting Rules (Optional)

Create alerts for important metrics:

```yaml
# High page load time alert
- alert: HighPageLoadTime
  expr: portfolio_performance_metrics{type="avg_page_load_time_ms"} > 5000
  for: 2m
  labels:
    severity: warning
  annotations:
    summary: 'Portfolio page load time is high'
    description: 'Page load time is {{ $value }}ms, above 5 second threshold'

# Low engagement alert
- alert: LowEngagement
  expr: rate(portfolio_demo_clicks_total[1h]) < 0.01
  for: 30m
  labels:
    severity: info
  annotations:
    summary: 'Portfolio engagement is low'
    description: 'Demo clicks are below expected rate'
```

---

**Last Updated**: 2026-02-08

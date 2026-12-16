# Portfolio Metrics → Grafana Integration Setup Guide

> **Complete step-by-step guide to set up portfolio metrics monitoring in Grafana**

## Step 1. Check the two data sources

The site sends events to `/api/metrics` for local counters. Each function instance starts at zero. Use these numbers to check event handling. They cannot give reliable daily totals.

Google Analytics collects browser events separately on the public domain after opt-in. Read those reports in the GA4 property. The public exporter never generates Google figures or needs access to the Google account.

```sh
curl -fsS https://portfolio.canepro.me/api/metrics
```

Look for `portfolio_page_views_total` and `portfolio_engagement_metrics` in the response.

## ☁️ Step 2: Set Up Grafana Cloud + Alloy

> **Why Grafana Cloud?** No need to manage Prometheus locally! Grafana Cloud's free tier includes 10k metrics series and 14 days retention - perfect for portfolio monitoring.

### 2.1 Create Grafana Cloud Account

1. **Sign up**: Go to https://grafana.com/products/cloud/
2. **Choose Free Tier**: 10,000 metrics series included
3. **Note your details**:
   - Organization slug (e.g., `yourname123`)
   - Grafana URL (e.g., `https://yourname123.grafana.net/`)

### 2.2 Get Prometheus Credentials

1. **Navigate**: Grafana Cloud Portal → **Data Sources**
2. **Select**: Prometheus data source
3. **Copy credentials**:
   ```
   Remote Write URL: https://prometheus-prod-XX-XX-X.grafana.net/api/prom/push
   Username: 123456
   ```
4. **Generate API Key**: Click "Generate API Key" for password

### 2.3 Deploy Grafana Alloy (Modern Collector)

> **📢 Update**: Grafana Agent is deprecated (EOL Nov 2025). We now use **Grafana Alloy** - the modern replacement.

**Choose your deployment method:**

#### Option A: Docker (Recommended)

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  grafana-alloy:
    image: grafana/alloy:latest
    container_name: portfolio-grafana-alloy
    volumes:
      - ./config.alloy:/etc/alloy/config.alloy
    command:
      - run
      - --server.http.listen-addr=0.0.0.0:12345
      - --storage.path=/var/lib/alloy/data
      - /etc/alloy/config.alloy
    ports:
      - '12345:12345' # Optional: for Alloy UI
    restart: unless-stopped
```

Create `config.alloy`:

```hcl
// Grafana Alloy configuration for Portfolio Metrics
// Note: Alloy uses HCL format (like Terraform) instead of YAML
logging {
  level  = "info"
  format = "logfmt"
}

// Prometheus scrape configuration
prometheus.scrape "portfolio_metrics" {
  targets = [
    {"__address__" = "portfolio.canepro.me:443"},
  ]

  forward_to      = [prometheus.remote_write.grafana_cloud.receiver]
  job_name        = "portfolio-metrics"
  metrics_path    = "/api/metrics"
  scheme          = "https"
  scrape_interval = "30s"
  scrape_timeout  = "10s"
}

// Remote write to Grafana Cloud
prometheus.remote_write "grafana_cloud" {
  endpoint {
    url = "YOUR_REMOTE_WRITE_URL"  // From step 2.2

    basic_auth {
      username = "YOUR_USERNAME"   // From step 2.2
      password = "YOUR_API_KEY"    // From step 2.2
    }
  }

  external_labels = {
    cluster     = "portfolio-monitoring"
    environment = "production"
  }
}

// Optional: HTTP server for UI and metrics
prometheus.exporter.self "alloy_metrics" { }

prometheus.scrape "alloy_metrics" {
  targets    = prometheus.exporter.self.alloy_metrics.targets
  forward_to = [prometheus.remote_write.grafana_cloud.receiver]
  job_name   = "alloy"
}
```

**Deploy**:

```bash
# Replace credentials in config.alloy first!
docker-compose up -d
```

#### Option B: Direct Installation

**Linux/macOS**:

```bash
# Download Alloy
curl -O -L "https://github.com/grafana/alloy/releases/latest/download/alloy-linux-amd64.zip"
unzip alloy-linux-amd64.zip
chmod +x alloy-linux-amd64

# Run Alloy
./alloy-linux-amd64 run --server.http.listen-addr=0.0.0.0:12345 config.alloy
```

**Windows**:

```powershell
# Download from: https://github.com/grafana/alloy/releases/latest
# Extract and run:
# alloy-windows-amd64.exe run --server.http.listen-addr=0.0.0.0:12345 config.alloy
```

### 2.4 Verify Data Collection

1. **Check Alloy Status**: `http://localhost:12345` (Alloy UI)
2. **Check Alloy logs**: `docker logs portfolio-grafana-alloy`
3. **Check Grafana Cloud**:
   - Go to your Grafana Cloud instance
   - **Explore** → **Prometheus**
   - Query: `portfolio_page_views_total`
4. **Generate test data**: Browse your portfolio to create metrics

---

## 🎨 Step 3: Create Grafana Cloud Dashboard

### 3.1 Access Your Grafana Cloud Instance

Open your Grafana Cloud URL (from Step 2.1): `https://yourname123.grafana.net/`

### 3.2 Create New Dashboard

1. **Click**: "+ Create" → "Dashboard"
2. **Add Panel** → Select "Time series" or "Stat"
3. **Data Source**: Should auto-select "Prometheus" (your cloud instance)

### 3.3 Page views and project visits

Use these counters to see activity in the serving instance.

```promql
portfolio_page_views
portfolio_engagement_metrics{type="project_views"}
portfolio_engagement_metrics{type="contact_submissions"}
```

### 3.5 Panel 3: Demo Performance Comparison

**Configuration**:

- **Panel Title**: "Live Demo Engagement"
- **Panel Type**: Bar chart or Stat

**PromQL Queries**:

```promql
# Chat demo clicks
portfolio_demo_clicks{demo_type="chat"}

# Dashboard demo clicks
portfolio_demo_clicks{demo_type="dashboard"}
```

## Step 4. Connect Google Analytics

Set the production build variable `NEXT_PUBLIC_GA_ID` to the web stream measurement ID and rebuild. The tag only runs on the canonical HTTPS domain. Visitors can allow or decline cookies below the footer and change their choice later. The site never sends contact fields, query strings or fragments in its Google events.

In Enhanced Measurement, disable page views on browser history changes, form interactions and site search. The app records route changes itself and reports a contact submission only after the server confirms acceptance. These settings avoid duplicate page views, unconfirmed submissions and search terms.

Check a fresh private window before opting in. There should be no Google tag request. Select Allow, visit another page and verify the page views in Realtime. Select Decline and confirm subsequent visits stop generating Google requests. Check local counters separately.

## 🧪 Step 5: Testing & Validation

### 5.1 Generate Test Data

**Browse Your Portfolio**:

1. Visit `https://portfolio.canepro.me`
2. Navigate between pages (Home, Projects, Contact)
3. Click demo buttons on enterprise project
4. Submit contact form (optional)
5. Open project detail pages

### 5.2 Verify Data Flow

**Check Metrics Endpoint**:

```bash
curl https://portfolio.canepro.me/api/metrics | grep portfolio_page_views
```

**Check Prometheus**:

- Query: `increase(portfolio_page_views_total[5m])`
- Should show increases based on your browsing

**Check Grafana**:

- Refresh dashboard
- Should show activity from your test browsing

### 5.3 Test Analytics Events

**Browser Dev Tools**:

1. Open Network tab
2. Navigate portfolio
3. Look for POST requests to `/api/metrics`
4. Verify Google Analytics events (if GA configured)

---

## 📊 Step 6: Dashboard Customization

### 6.1 Recommended Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│                    Portfolio Analytics                       │
├─────────────┬─────────────┬─────────────┬─────────────────┤
│ Active      │ Page Views  │ Demo Clicks │ Performance     │
│ Visitors    │ Today       │ Today       │ (Load Time)     │
│             │             │             │                 │
│    [#]      │    [#]      │    [#]      │    [###] ms     │
└─────────────┴─────────────┴─────────────┴─────────────────┤
├─────────────────────────────────────────────────────────────┤
│           Engagement Timeline (24h)                        │
│  [Time series showing page views, demo clicks, contacts]   │
├─────────────────────────────────────────────────────────────┤
│ Demo Performance     │ Geographic Distribution              │
│ Chat: [##] clicks    │ Countries: [#]                      │
│ Dashboard: [##]      │ Top: US, UK, CA                     │
└─────────────────────┴─────────────────────────────────────┘
```

### 6.2 Dashboard Settings

**General**:

- **Title**: "Portfolio Analytics - Real-time Visitor Engagement"
- **Refresh**: 30s
- **Time Range**: Last 24 hours (default)

**Theme**: Dark (to match your portfolio aesthetic)

### 6.3 Shared Dashboard (Optional)

If you want to share this dashboard externally (e.g., with recruiters) without exposing credentials:

1. **Create Dashboard Snapshot** or set **Public Access**
2. **Add to Portfolio**: Link in footer or about section
3. **Meta-Demo**: "See your visit tracked in real-time"

---

## 🚀 Step 7: Go Live!

### 7.1 Final Checklist

- [ ] Code deployed to production
- [ ] `/api/metrics` endpoint accessible
- [ ] Grafana Cloud account created
- [ ] Grafana Alloy deployed and running
- [ ] Alloy successfully sending data to Grafana Cloud
- [ ] Grafana Cloud dashboard created with 5 panels
- [ ] Test data showing in dashboard
- [ ] Analytics tracking demo clicks
- [ ] Performance metrics displaying

### 7.2 Monitor for Issues

**Common Issues**:

- CORS errors: Check domain spelling in configs
- No metrics: Verify endpoint returns 200 status
- Missing data: Check Grafana Alloy connectivity
- Dashboard errors: Verify PromQL query syntax
- Authentication: Check Grafana Cloud credentials

**Debug Commands**:

```bash
# Test portfolio endpoint
curl -I https://portfolio.canepro.me/api/metrics

# Check Alloy status (if UI enabled)
curl http://localhost:12345

# Check Alloy logs
docker logs portfolio-grafana-alloy

# Test in Grafana Cloud Explore
# Go to: https://yourname.grafana.net/explore
# Query: portfolio_page_views_total
```

---

## 🎉 Step 8: Celebrate Your Meta-Demo!

**What You've Built**:

🎯 **Self-Demonstrating Portfolio**: Your portfolio now demonstrates monitoring expertise while visitors explore it

📊 **Real-time Analytics**: Track visitor engagement, demo interactions, and site performance

🚀 **Professional Differentiation**: Showcases advanced DevOps skills beyond static code samples

💼 **Business Value**: Demonstrates data-driven decision making and monitoring best practices

**Share Your Success**:

- Update LinkedIn with your new monitoring capabilities
- Blog about the meta-demonstration concept
- Show interviewers the live dashboard during portfolio reviews
- Use metrics to optimize portfolio performance

---

## 🛠️ Troubleshooting Guide

### Issue: Metrics Endpoint Returns 404

**Solution**:

```bash
# Check if API route exists
ls -la src/pages/api/metrics.js

# Verify deployment includes the file
curl -I https://portfolio.canepro.me/api/metrics
```

### Issue: No Data in Grafana Cloud

**Steps**:

1. **Check Grafana Alloy**: `http://localhost:12345` (Alloy UI)
2. **Test metrics endpoint**: `curl https://portfolio.canepro.me/api/metrics`
3. **Check Alloy logs**: `docker logs portfolio-grafana-alloy`
4. **Verify PromQL queries** in Grafana query editor
5. **Check time range** (data might be outside current view)
6. **Test in Grafana Explore**: Use Explore tab to test queries manually

### Issue: Analytics Not Tracking

**Solutions**:

1. Check browser console for JavaScript errors
2. Check Google Analytics Realtime after opting in on the public domain
3. Look for network requests to `/api/metrics` in dev tools
4. Test with different browsers/devices

---

## 📞 Support

**Documentation**:

- Full deployment guide: `docs/DEPLOYMENT.md`
- Project architecture: `docs/ARCHITECTURE.md`

**Debugging**:

- Check browser dev tools console
- Monitor Netlify function logs
- Review Grafana Alloy logs (`docker logs portfolio-grafana-alloy`)
- Use Grafana Cloud Explore tab for query testing

**Updates**:

- Monitor GitHub issues for improvements
- Check changelog for new features
- Update dependencies regularly

---

**🎯 Success Metric**: When visitors to your portfolio can see their own engagement tracked in real-time on your Grafana dashboard, demonstrating your monitoring expertise in action!

**Last Updated**: January 2025  
**Version**: v1.0.0

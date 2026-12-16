import { googleEvent } from './google-analytics';

interface AnalyticsEvent {
  event_name: string;
  parameters: Record<string, unknown>;
}

interface CustomMetric {
  metric_type: string;
  metadata: Record<string, unknown>;
}

class AnalyticsService {
  private isClient = typeof window !== 'undefined';
  private startTime = Date.now();
  private currentPath?: string;
  private googlePageSent = false;

  private async sendCustomMetric(metric: CustomMetric): Promise<void> {
    if (!this.isClient) return;

    try {
      const response = await fetch('/api/metrics', {
        // Visibility changes can fire while WebKit is unloading the current page.
        keepalive: true,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metric),
      });

      if (!response.ok) {
        console.warn('Failed to send custom metric:', await response.text());
      }
    } catch (error) {
      console.warn('Error sending custom metric:', error);
    }
  }

  // Combined tracking method
  private track(gaEvent: AnalyticsEvent, customMetric?: CustomMetric): void {
    // Send to Google Analytics
    googleEvent(gaEvent.event_name, gaEvent.parameters);

    // Send to custom metrics API
    if (customMetric) {
      this.sendCustomMetric(customMetric);
    }
  }

  // A route revisit is a new view. Granting consent mid-visit only adds the Google view.
  trackPageView(page: string, title: string, restored = false): void {
    if (this.currentPath !== page || restored) {
      this.currentPath = page;
      this.googlePageSent = false;
      void this.sendCustomMetric({
        metric_type: 'page_view',
        metadata: { page: this.getPageType(page), title, timestamp: Date.now() },
      });
    }
    if (!this.googlePageSent) {
      this.googlePageSent = googleEvent('page_view', { page_title: title, page_path: page });
    }
  }

  /**
   * Track demo button clicks for portfolio engagement analysis
   *
   * This method demonstrates custom business logic tracking for DevOps showcasing.
   * Tracks when visitors interact with live demos (chat, dashboard) to measure
   * engagement with technical demonstrations.
   *
   * @param demoType - Type of demo ('chat', 'dashboard', etc.)
   * @param projectSlug - Project identifier for the demo
   */
  trackDemoAccess(demoType: string, projectSlug: string): void {
    this.track(
      {
        event_name: 'portfolio_demo_access',
        parameters: {
          demo_type: demoType,
          project: projectSlug,
          engagement_time: Date.now() - this.startTime,
        },
      },
      {
        metric_type: 'demo_click',
        metadata: {
          demo_type: demoType,
          project_slug: projectSlug,
          timestamp: Date.now(),
        },
      }
    );
  }

  // The server already counts successful deliveries in /api/metrics.
  trackContactSubmission(): void {
    googleEvent('contact_submission', { method: 'portfolio_form' });
  }

  // Project Detail View Tracking
  trackProjectView(projectSlug: string, projectTitle: string): void {
    this.track(
      {
        event_name: 'project_view',
        parameters: {
          project_slug: projectSlug,
          project_title: projectTitle,
          timestamp: Date.now(),
        },
      },
      {
        metric_type: 'project_view',
        metadata: {
          project_slug: projectSlug,
          project_title: projectTitle,
          timestamp: Date.now(),
        },
      }
    );
  }

  // Performance Tracking
  trackPerformanceMetrics(): void {
    if (!this.isClient || !window.performance) return;

    // Get Core Web Vitals and other performance metrics
    const navigation = window.performance.getEntriesByType(
      'navigation'
    )[0] as PerformanceNavigationTiming;
    if (!navigation?.loadEventEnd) return;

    const metrics = {
      // Page load time
      load_time: navigation.loadEventEnd - navigation.startTime,

      // First Contentful Paint (if available)
      fcp: this.getPerformanceMetric('first-contentful-paint'),

      // Largest Contentful Paint (if available)
      lcp: this.getPerformanceMetric('largest-contentful-paint'),

      // Time to Interactive (approximation using fetchStart as baseline)
      tti: navigation.domInteractive - navigation.fetchStart,

      // DOM Content Loaded
      dcl: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
    };

    this.track(
      {
        event_name: 'performance_metrics',
        parameters: {
          page_load_time: metrics.load_time,
          first_contentful_paint: metrics.fcp,
          largest_contentful_paint: metrics.lcp,
          time_to_interactive: metrics.tti,
          dom_content_loaded: metrics.dcl,
        },
      },
      {
        metric_type: 'performance_update',
        metadata: {
          load_time: metrics.load_time,
          fcp: metrics.fcp,
          lcp: metrics.lcp,
          tti: metrics.tti,
          dcl: metrics.dcl,
          timestamp: Date.now(),
        },
      }
    );
  }

  // Helper Methods
  private getPageType(path: string): string {
    if (path === '/' || path === '') return 'home';
    if (path.startsWith('/projects')) return 'projects';
    if (path.startsWith('/contact')) return 'contact';
    return 'other';
  }

  private getPerformanceMetric(metricName: string): number | undefined {
    if (!this.isClient || !window.performance?.getEntriesByName) return undefined;

    const entries = performance.getEntriesByName(metricName);
    if (entries.length > 0) {
      const entry = entries[0] as PerformanceEntry & { value?: number };
      return entry.value || entry.startTime;
    }
    return undefined;
  }

  // Initialize performance tracking on page load
  initializeTracking(): void {
    if (!this.isClient) return;

    // Track performance metrics after page load
    const measure = () => setTimeout(() => this.trackPerformanceMetrics(), 1000);
    if (document.readyState === 'complete') measure();
    else window.addEventListener('load', measure, { once: true });

    // Track page visibility changes for engagement
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // User switched away - could indicate bounce
        const sessionTime = Date.now() - this.startTime;
        if (sessionTime < 5000) {
          // Less than 5 seconds = potential bounce
          this.sendCustomMetric({
            metric_type: 'performance_update',
            metadata: {
              bounce_rate: 1,
              session_time: sessionTime,
            },
          });
        }
      }
    });
  }
}

// Create singleton instance
export const analytics = new AnalyticsService();

// Export for backward compatibility with existing code
export const trackDemoAccess = (demoType: string, projectSlug: string) => {
  analytics.trackDemoAccess(demoType, projectSlug);
};

// Export main analytics instance as default
export default analytics;

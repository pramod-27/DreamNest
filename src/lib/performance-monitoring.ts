// Performance monitoring utilities for DreamNest
import { useState, useEffect } from 'react'
import { supabase } from './supabase'

interface PerformanceMetrics {
  pageLoad: {
    domContentLoaded: number
    loadComplete: number
    firstPaint: number
    firstContentfulPaint: number
    largestContentfulPaint: number
  }
  resources: {
    totalSize: number
    totalRequests: number
    imageOptimizations: number
    cacheHits: number
  }
  userInteraction: {
    clickResponse: number
    formSubmission: number
    imageLoad: number
    galleryNavigation: number
  }
  database: {
    queryTime: number
    connectionPool: number
    indexUsage: number
    slowQueries: number
  }
}

interface AlertThresholds {
  pageLoadTime: number // milliseconds
  resourceSize: number // bytes
  apiResponseTime: number // milliseconds
  databaseQueryTime: number // milliseconds
  errorRate: number // percentage
}

export class PerformanceMonitor {
  private metrics: PerformanceMetrics
  private observers: PerformanceObserver[]
  private alerts: AlertThresholds
  private startTime: number

  constructor() {
    this.metrics = this.initializeMetrics()
    this.observers = []
    this.startTime = Date.now()
    this.alerts = {
      pageLoadTime: 3000,
      resourceSize: 5 * 1024 * 1024, // 5MB
      apiResponseTime: 2000,
      databaseQueryTime: 1000,
      errorRate: 5
    }

    this.initializeObservers()
    this.trackUserInteractions()
  }

  private initializeMetrics(): PerformanceMetrics {
    return {
      pageLoad: {
        domContentLoaded: 0,
        loadComplete: 0,
        firstPaint: 0,
        firstContentfulPaint: 0,
        largestContentfulPaint: 0
      },
      resources: {
        totalSize: 0,
        totalRequests: 0,
        imageOptimizations: 0,
        cacheHits: 0
      },
      userInteraction: {
        clickResponse: 0,
        formSubmission: 0,
        imageLoad: 0,
        galleryNavigation: 0
      },
      database: {
        queryTime: 0,
        connectionPool: 0,
        indexUsage: 0,
        slowQueries: 0
      }
    }
  }

  private initializeObservers() {
    // Page load timing
    if (typeof window !== 'undefined' && 'performance' in window) {
      // Navigation timing
      const navigationObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming
            this.metrics.pageLoad.domContentLoaded = navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart
            this.metrics.pageLoad.loadComplete = navEntry.loadEventEnd - navEntry.loadEventStart
          }
        }
      })
      navigationObserver.observe({ entryTypes: ['navigation'] })
      this.observers.push(navigationObserver)

      // Paint timing
      const paintObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'paint') {
            if (entry.name === 'first-paint') {
              this.metrics.pageLoad.firstPaint = entry.startTime
            } else if (entry.name === 'first-contentful-paint') {
              this.metrics.pageLoad.firstContentfulPaint = entry.startTime
            }
          }
        }
      })
      paintObserver.observe({ entryTypes: ['paint'] })
      this.observers.push(paintObserver)

      // Largest contentful paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        this.metrics.pageLoad.largestContentfulPaint = lastEntry.startTime
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
      this.observers.push(lcpObserver)

      // Resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resource = entry as PerformanceResourceTiming
            this.metrics.resources.totalRequests++

            // Calculate resource size if available
            if (resource.transferSize) {
              this.metrics.resources.totalSize += resource.transferSize
            }

            // Check for optimized images
            if (resource.name.includes('format=webp') || resource.name.includes('width=')) {
              this.metrics.resources.imageOptimizations++
            }

            // Check cache hits (duration 0 or very low suggests cache hit)
            if (resource.duration < 10) {
              this.metrics.resources.cacheHits++
            }
          }
        }
      })
      resourceObserver.observe({ entryTypes: ['resource'] })
      this.observers.push(resourceObserver)
    }
  }

  private trackUserInteractions() {
    if (typeof document !== 'undefined') {
      // Track click response times
      document.addEventListener('click', (event) => {
        const clickStart = performance.now()

        requestAnimationFrame(() => {
          this.metrics.userInteraction.clickResponse =
            Math.max(this.metrics.userInteraction.clickResponse, performance.now() - clickStart)
        })
      })

      // Track form submissions
      document.addEventListener('submit', (event) => {
        const submitStart = performance.now()

        // This will be updated when the form submission completes
        this.metrics.userInteraction.formSubmission = performance.now() - submitStart
      })

      // Track image loading performance
      document.addEventListener('load', (event) => {
        const target = event.target as HTMLElement
        if (target.tagName === 'IMG') {
          const img = target as HTMLImageElement
          if (img.dataset.loadTime) {
            const loadTime = parseFloat(img.dataset.loadTime)
            this.metrics.userInteraction.imageLoad = Math.max(this.metrics.userInteraction.imageLoad, loadTime)
          }
        }
      }, true)
    }
  }

  // Database performance tracking
  trackDatabasePerformance(queryTime: number, queryType: string, affectedRows?: number) {
    this.metrics.database.queryTime = Math.max(this.metrics.database.queryTime, queryTime)

    if (queryTime > this.alerts.databaseQueryTime) {
      this.metrics.database.slowQueries++
      this.triggerAlert('slow_query', {
        queryType,
        queryTime,
        threshold: this.alerts.databaseQueryTime
      })
    }

    this.logPerformanceEvent('database_query', {
      queryType,
      queryTime,
      affectedRows
    })
  }

  // API response tracking
  trackAPIResponse(endpoint: string, responseTime: number, statusCode: number) {
    if (responseTime > this.alerts.apiResponseTime) {
      this.triggerAlert('slow_api', {
        endpoint,
        responseTime,
        threshold: this.alerts.apiResponseTime
      })
    }

    if (statusCode >= 400) {
      this.triggerAlert('api_error', {
        endpoint,
        statusCode,
        responseTime
      })
    }

    this.logPerformanceEvent('api_response', {
      endpoint,
      responseTime,
      statusCode
    })
  }

  // Image gallery performance
  trackGalleryPerformance(imageCount: number, loadTime: number) {
    this.metrics.userInteraction.galleryNavigation = Math.max(
      this.metrics.userInteraction.galleryNavigation,
      loadTime
    )

    this.logPerformanceEvent('gallery_load', {
      imageCount,
      loadTime,
      avgTimePerImage: loadTime / imageCount
    })
  }

  // Get current metrics
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics }
  }

  // Get performance score (0-100)
  getPerformanceScore(): number {
    let score = 100

    // Page load penalties
    if (this.metrics.pageLoad.loadComplete > this.alerts.pageLoadTime) {
      score -= 20
    }

    if (this.metrics.pageLoad.largestContentfulPaint > 2500) {
      score -= 15
    }

    // Resource size penalties
    if (this.metrics.resources.totalSize > this.alerts.resourceSize) {
      score -= 10
    }

    // Database performance penalties
    if (this.metrics.database.slowQueries > 0) {
      score -= this.metrics.database.slowQueries * 5
    }

    return Math.max(0, score)
  }

  // Get performance recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = []

    if (this.metrics.pageLoad.loadComplete > this.alerts.pageLoadTime) {
      recommendations.push('Page load time is slow. Consider optimizing images and reducing bundle size.')
    }

    if (this.metrics.pageLoad.largestContentfulPaint > 2500) {
      recommendations.push('Largest contentful paint is high. Optimize hero images and critical CSS.')
    }

    if (this.metrics.resources.totalSize > this.alerts.resourceSize) {
      recommendations.push('Total page size is large. Implement better image compression and lazy loading.')
    }

    const cacheHitRate = (this.metrics.resources.cacheHits / this.metrics.resources.totalRequests) * 100
    if (cacheHitRate < 50) {
      recommendations.push('Cache hit rate is low. Implement proper caching strategies.')
    }

    if (this.metrics.database.slowQueries > 0) {
      recommendations.push('Slow database queries detected. Review indexes and query optimization.')
    }

    if (this.metrics.userInteraction.clickResponse > 100) {
      recommendations.push('Click response time is high. Optimize JavaScript execution and reduce blocking operations.')
    }

    return recommendations
  }

  // Log performance events to database
  private async logPerformanceEvent(eventType: string, data: any) {
    try {
      await supabase
        .from('performance_logs')
        .insert({
          event_type: eventType,
          metrics: data,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          url: typeof window !== 'undefined' ? window.location.href : null,
          timestamp: new Date().toISOString()
        })
    } catch (error) {
      console.error('Error logging performance event:', error)
    }
  }

  // Trigger performance alert
  private async triggerAlert(alertType: string, data: any) {
    try {
      await supabase
        .from('performance_alerts')
        .insert({
          alert_type: alertType,
          severity: 'warning',
          message: this.getAlertMessage(alertType, data),
          data,
          resolved: false,
          created_at: new Date().toISOString()
        })
    } catch (error) {
      console.error('Error triggering performance alert:', error)
    }
  }

  private getAlertMessage(alertType: string, data: any): string {
    switch (alertType) {
      case 'slow_query':
        return `Slow database query detected: ${data.queryType} took ${data.queryTime}ms (threshold: ${data.threshold}ms)`
      case 'slow_api':
        return `Slow API response: ${data.endpoint} took ${data.responseTime}ms (threshold: ${data.threshold}ms)`
      case 'api_error':
        return `API error: ${data.endpoint} returned ${data.statusCode}`
      default:
        return `Performance alert: ${alertType}`
    }
  }

  // Generate performance report
  async generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      metrics: this.metrics,
      score: this.getPerformanceScore(),
      recommendations: this.getRecommendations(),
      summary: {
        totalRequests: this.metrics.resources.totalRequests,
        cacheHitRate: this.metrics.resources.totalRequests > 0
          ? (this.metrics.resources.cacheHits / this.metrics.resources.totalRequests) * 100
          : 0,
        optimizedImages: this.metrics.resources.imageOptimizations,
        slowQueries: this.metrics.database.slowQueries,
        pageLoadTime: this.metrics.pageLoad.loadComplete
      }
    }

    try {
      await supabase
        .from('performance_reports')
        .insert({
          report_data: report,
          created_at: new Date().toISOString()
        })
    } catch (error) {
      console.error('Error saving performance report:', error)
    }

    return report
  }

  // Cleanup observers
  cleanup() {
    this.observers.forEach(observer => observer.disconnect())
    this.observers = []
  }
}

// React hook for performance monitoring
export function usePerformanceMonitor() {
  const [monitor] = useState(() => new PerformanceMonitor())

  useEffect(() => {
    return () => {
      monitor.cleanup()
    }
  }, [monitor])

  return monitor
}

// Performance monitoring middleware for API calls
export function withPerformanceTracking<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  operationName: string
) {
  return async (...args: T): Promise<R> => {
    const startTime = performance.now()

    try {
      const result = await fn(...args)
      const duration = performance.now() - startTime

      // Track successful operation
      if (typeof window !== 'undefined' && (window as any).performanceMonitor) {
        (window as any).performanceMonitor.trackAPIResponse(operationName, duration, 200)
      }

      return result
    } catch (error) {
      const duration = performance.now() - startTime

      // Track failed operation
      if (typeof window !== 'undefined' && (window as any).performanceMonitor) {
        (window as any).performanceMonitor.trackAPIResponse(
          operationName,
          duration,
          (error as any).status || 500
        )
      }

      throw error
    }
  }
}

// Initialize performance monitoring
export function initializePerformanceMonitoring() {
  if (typeof window !== 'undefined') {
    const monitor = new PerformanceMonitor()

    // Make it globally available
    ;(window as any).performanceMonitor = monitor

    // Generate report every 5 minutes
    setInterval(() => {
      monitor.generateReport()
    }, 5 * 60 * 1000)

    return monitor
  }

  return null
}
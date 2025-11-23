// SENTRY COMPLETELY DISABLED - Package removed to prevent native crashes
// This file is kept for reference only but is not used

/*
import * as Sentry from "@sentry/react-native";
import { Platform } from "react-native";

/**
 * Sentry Configuration
 *
 * Error tracking and performance monitoring
 *
 * Setup:
 * 1. Create a Sentry account at https://sentry.io
 * 2. Create a new project for React Native
 * 3. Copy your DSN (Data Source Name)
 * 4. Replace the DSN below with your actual DSN
 * 5. Update organization and project in app.json
 */

// Initialize Sentry - DISABLED
export const initSentry = () => {
  console.log('[Sentry] Completely disabled - package removed');
  return;
};

// Export dummy Sentry instance
export default {
  captureException: () => {},
  captureMessage: () => {},
  addBreadcrumb: () => {},
  setUser: () => {},
  setTag: () => {},
};

/*
ORIGINAL CODE - COMMENTED OUT TO PREVENT IMPORT ERRORS:

import * as Sentry from "@sentry/react-native";
export const initSentry = () => {
  // Sentry React Native is not supported on web
  // Skip initialization on web platform
  if (Platform.OS === 'web') {
    console.log('[Sentry] Skipping initialization on web platform');
    return;
  }

  // Skip if DSN is not configured (placeholder or empty)
  if (!SENTRY_DSN || SENTRY_DSN === 'YOUR_SENTRY_DSN_HERE' || SENTRY_DSN.trim() === '') {
    console.log('[Sentry] Skipping initialization - DSN not configured');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,

    // Enable in production, disable in development
    enabled: !__DEV__,

    // Environment
    environment: __DEV__ ? "development" : "production",

    // Release tracking
    // Automatically set by sentry-expo
    // release: 'prayer-times@1.0.0',

    // Sample rate for error events (1.0 = 100%)
    tracesSampleRate: 1.0,

    // Enable Native Crash Reporting (iOS/Android)
    enableNative: true,

    // Enable Auto Session Tracking
    enableAutoSessionTracking: true,

    // Session tracking timeout (30 seconds)
    sessionTrackingIntervalMillis: 30000,

    // Attach stack trace to messages
    attachStacktrace: true,

    // Before sending error to Sentry
    beforeSend(event, hint) {
      // Filter out certain errors if needed
      // if (event.exception) {
      //   console.log('Sentry Error:', event);
      // }
      return event;
    },

    // Before sending breadcrumb
    beforeBreadcrumb(breadcrumb, hint) {
      // Modify or filter breadcrumbs
      return breadcrumb;
    },

    // Integrations
    integrations: [
      new Sentry.ReactNativeTracing({
        // Enable tracing for navigation
        routingInstrumentation: new Sentry.ReactNavigationInstrumentation(),

        // Enable profiling
        enableAppStartTracking: true,
        enableNativeFramesTracking: true,
        enableStallTracking: true,
      }),
    ],
  });
};

// Export Sentry instance
export default Sentry;

/**
 * Usage Examples:
 *
 * 1. Capture an error manually:
 *    import Sentry from './config/sentry';
 *    try {
 *      // code that might throw
 *    } catch (error) {
 *      Sentry.captureException(error);
 *    }
 *
 * 2. Capture a message:
 *    Sentry.captureMessage('Something went wrong', 'error');
 *
 * 3. Add breadcrumbs:
 *    Sentry.addBreadcrumb({
 *      category: 'prayer-times',
 *      message: 'Fetched prayer times',
 *      level: 'info',
 *    });
 *
 * 4. Set user context:
 *    Sentry.setUser({
 *      id: userId,
 *      language: userLanguage,
 *    });
 *
 * 5. Set custom tags:
 *    Sentry.setTag('prayer_method', 'diyanet');
 *
 * 6. Performance monitoring:
 *    const transaction = Sentry.startTransaction({
 *      name: 'fetchPrayerTimes',
 *      op: 'api.request',
 *    });
 *    // ... do work
 *    transaction.finish();
 */

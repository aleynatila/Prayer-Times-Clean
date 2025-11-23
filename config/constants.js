// API Configuration
export const ALADHAN_API_BASE_URL = 'https://api.aladhan.com/v1';
export const ALADHAN_CALCULATION_METHOD = 13; // Turkey Diyanet method

// Kaaba Coordinates
export const KAABA_LATITUDE = 21.4225;
export const KAABA_LONGITUDE = 39.8262;

// Prayer Names
export const PRAYER_NAMES = {
  Fajr: 'Fajr',
  Sunrise: 'Sunrise',
  Dhuhr: 'Dhuhr',
  Asr: 'Asr',
  Maghrib: 'Maghrib',
  Isha: 'Isha',
};

// Prayer Order (for countdown)
export const PRAYER_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// AdMob Configuration
// IMPORTANT: Replace these with your actual AdMob IDs before publishing
export const ADMOB_CONFIG = {
  ios: {
    bannerId: __DEV__ ? 'ca-app-pub-3940256099942544/2934735716' : 'ca-app-pub-YOUR-IOS-BANNER-ID',
    interstitialId: __DEV__ ? 'ca-app-pub-3940256099942544/4411468910' : 'ca-app-pub-YOUR-IOS-INTERSTITIAL-ID',
  },
  android: {
    bannerId: __DEV__ ? 'ca-app-pub-3940256099942544/6300978111' : 'ca-app-pub-YOUR-ANDROID-BANNER-ID',
    interstitialId: __DEV__ ? 'ca-app-pub-3940256099942544/1033173712' : 'ca-app-pub-YOUR-ANDROID-INTERSTITIAL-ID',
  },
};

// Notification Configuration
export const NOTIFICATION_CONFIG = {
  defaultReminderMinutes: 10, // Notify 10 minutes before prayer
  channelId: 'prayer-times',
  channelName: 'Prayer Time Reminders',
  channelDescription: 'Notifications for upcoming prayer times',
};

// Storage Keys
export const STORAGE_KEYS = {
  PRAYER_TIMES: 'prayer_times',
  LOCATION: 'location',
  CITY_NAME: 'city_name',
  SETTINGS: 'settings',
  THEME: 'theme',
  LANGUAGE: 'language',
  NOTIFICATIONS_ENABLED: 'notifications_enabled',
  APP_LAUNCH_COUNT: 'app_launch_count',
  LAST_FETCH_DATE: 'last_fetch_date',
  ONBOARDING_COMPLETED: 'onboarding_completed',
};

// Default Settings
export const DEFAULT_SETTINGS = {
  notificationsEnabled: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  reminderMinutes: 10,
  theme: 'system', // 'light', 'dark', or 'system'
  language: 'tr', // 'tr' or 'en'
  autoLocation: true,
};

// App Info
export const APP_INFO = {
  version: '1.0.0',
  privacyPolicyUrl: (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_PRIVACY_URL) || 'https://yourwebsite.com/privacy-policy',
  supportEmail: (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_SUPPORT_EMAIL) || 'support@yourapp.com',
};

// Validation helper - Only warn in production or when explicitly enabled
const shouldWarnAboutEnv = !__DEV__ || (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_WARN_ENV === 'true');

if (shouldWarnAboutEnv) {
  if (APP_INFO.privacyPolicyUrl.includes('yourwebsite.com')) {
    console.warn('⚠️ WARNING: Using placeholder privacy policy URL. Set EXPO_PUBLIC_PRIVACY_URL in .env');
  }
  if (APP_INFO.supportEmail.includes('yourapp.com')) {
    console.warn('⚠️ WARNING: Using placeholder support email. Set EXPO_PUBLIC_SUPPORT_EMAIL in .env');
  }
}

// Location Settings
export const LOCATION_CONFIG = {
  accuracy: 5, // Medium accuracy (saves battery)
  timeout: 10000, // 10 seconds
  maxAge: 3600000, // 1 hour cache
};

// Sensor Settings
export const SENSOR_CONFIG = {
  updateInterval: 50, // ms - Slower updates = less jitter
  smoothingFactor: 0.15, // Lower = much smoother, less sensitive to noise
};

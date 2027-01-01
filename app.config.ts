import type { ExpoConfig } from 'expo/config';

// App settings that Expo and the app stores read.
// Icons are drawn by scripts/make-icons.ps1.
const config: ExpoConfig = {
  name: 'VitalTrend',
  slug: 'vitaltrend',
  scheme: 'vitaltrend',
  // The version people see in the stores. Raise it for each release (1.0.1, 1.1.0, ...).
  // Build numbers (iOS buildNumber / Android versionCode) are raised automatically by
  // EAS for every build (see "appVersionSource": "remote" in eas.json).
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light', // always light mode: dark text on white is easiest to read
  icon: './assets/icon.png',
  ios: {
    bundleIdentifier: 'com.vitaltrend.app',
    supportsTablet: false,
    infoPlist: {
      // The app uses no custom encryption, so Apple's export question is "No".
      ITSAppUsesNonExemptEncryption: false,
    },
    // Apple privacy manifest: the app collects no data and does no tracking.
    // The "required reason" APIs below are used by React Native / Expo itself.
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['C617.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['E174.1'] },
      ],
    },
  },
  android: {
    package: 'com.vitaltrend.app',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FFFFFF',
    },
    // Only permissions added by plugins (notifications) are used. Nothing else.
    permissions: [],
  },
  web: {
    // One page that runs fully in the browser (no server-side rendering).
    bundler: 'metro',
    output: 'single',
    favicon: './assets/icon.png',
  },
  // Only set when building the GitHub Pages version (scripts/build-site.js).
  experiments: process.env.WEB_BASE_URL ? { baseUrl: process.env.WEB_BASE_URL } : undefined,
  // After you run `eas init` (README part 7), add the project ID it prints, like this:
  // extra: { eas: { projectId: '1a2b3c4d-....' } },
  plugins: [
    'expo-router',
    'expo-sqlite',
    [
      // Shown for a moment while the app starts: the heart logo on white.
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
      },
    ],
    [
      'expo-notifications',
      {
        // Android shows this small white heart in the status bar for the daily reminder.
        icon: './assets/notification-icon.png',
        color: '#B3261E',
      },
    ],
  ],
};

export default config;

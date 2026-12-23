import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'RideCore',
  slug: 'ridecore-rider',
  extra: {
    eas: { projectId: '43d9e106-4932-4553-9d79-aaf1a6b5c242' },
  },
  version: '0.1.0',
  orientation: 'portrait',
  scheme: 'ridecore',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  web: {
    favicon: './assets/favicon.png',
    name: 'RideCore',
    shortName: 'RideCore',
    themeColor: '#FAF9F6',
    backgroundColor: '#FAF9F6',
  },
  ios: { supportsTablet: true, bundleIdentifier: 'com.ridecore.rider' },
  android: {
    package: 'com.ridecore.rider',
    softwareKeyboardLayoutMode: 'resize',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#191919',
    },
    // Native libraries must not implicitly request unsupported MVP capabilities.
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
  },
  plugins: [
    [
      'expo-secure-store',
      { configureAndroidBackup: true, faceIDPermission: false },
    ],
    ['expo-status-bar', { style: 'dark' }],
    ['expo-dev-client', { launchMode: 'most-recent' }],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FAF9F6',
        image: './assets/splash.png',
        imageWidth: 220,
      },
    ],
    '@maplibre/maplibre-react-native',
    // Lets demo builds reach a laptop backend over plain http on the local
    // network. The app itself refuses plain http to any public address.
    ['expo-build-properties', { android: { usesCleartextTraffic: true } }],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'RideCore uses your location to help you choose your pickup point.',
        isAndroidBackgroundLocationEnabled: false,
        isAndroidForegroundServiceEnabled: false,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'RideCore uses your photo library so drivers can add a profile photo for riders to recognise.',
      },
    ],
  ],
};

export default config;

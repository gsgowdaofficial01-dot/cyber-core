// Capacitor Android APK configuration for wrapping the built `dist/` bundle.
// Usage on a machine with Android Studio / Android SDK:
//   npm run build
//   npm install @capacitor/core @capacitor/cli @capacitor/android
//   npx cap add android && npx cap sync android
//   cd android && ./gradlew assembleRelease

export interface CapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    androidScheme?: string;
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
  };
}

const config: CapacitorConfig = {
  appId: 'edu.cit.cybershield',
  appName: 'CyberShield',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#F8FAFC',
  },
};

export default config;

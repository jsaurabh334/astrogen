// Mobile App Configuration
// This file centralizes all environment-specific settings

export const config = {
    // API Configuration
    api: {
        baseUrl: __DEV__
            ? 'http://192.168.29.210:3000/api'  // Use your Mac's IP for Android emulator
            : 'https://api.astrochat.com/api', // Production
        timeout: 30000,
    },

    // Google OAuth
    google: {
        // Replace with your actual Web Client ID from Google Cloud Console
        // Get it from: https://console.cloud.google.com/apis/credentials
        webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',

        // iOS Client ID (optional - will be read from GoogleService-Info.plist if not provided)
        iosClientId: '',
    },

    // Feature Flags
    features: {
        enableGoogleSignIn: true,
        enableOTPAuth: true,
        enableBiometrics: false, // Not yet implemented
        enablePushNotifications: false, // Not yet implemented
    },

    // App Settings
    app: {
        name: 'Astro Chat',
        version: '1.0.0',
        supportEmail: 'support@astrochat.com',
    },

    // Chat Settings
    chat: {
        maxMessageLength: 500,
        typingIndicatorTimeout: 3000,
        messageLoadLimit: 50,
    },

    // Development Settings
    dev: {
        enableMockAuth: __DEV__, // Use MOCK_TOKEN_ bypass in development
        enableDebugLogs: __DEV__,
    },
};

export default config;

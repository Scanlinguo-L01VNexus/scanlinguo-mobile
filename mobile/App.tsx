// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import * as Sentry from '@sentry/react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/ErrorBoundary';
import { flush, startAnalytics, track } from './src/lib/analytics';
import { APP_VERSION, SENTRY_DSN } from './src/lib/config';
import { storage } from './src/lib/storage';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/state/AuthContext';
import { CardsProvider } from './src/state/CardsContext';
import { colors } from './src/theme';

// Sentry chỉ bật khi có DSN trong app.json > extra.sentryDsn (theo dõi crash và lỗi JS)
if (SENTRY_DSN) {
  Sentry.init({ dsn: SENTRY_DSN, release: `scanlinguo@${APP_VERSION}`, tracesSampleRate: 0.2, sendDefaultPii: false });
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.background } };

function App() {
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    storage.isOnboarded().then(setOnboarded);
    startAnalytics();
    void track('app_open', { version: APP_VERSION });
    void flush();
  }, []);

  if (onboarded === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <CardsProvider>
            <NavigationContainer theme={theme}>
              <StatusBar style="dark" />
              <RootNavigator onboarded={onboarded} />
            </NavigationContainer>
          </CardsProvider>
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

export default SENTRY_DSN ? Sentry.wrap(App) : App;

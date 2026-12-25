// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { resolveApiUrl } from './apiUrl';

type Extra = { apiUrl?: string; feedbackUrl?: string; sentryDsn?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** Máy tính đang chạy thử (xem resolveApiUrl): trang web hoặc Metro bundler. */
function devHost(): string | undefined {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? undefined : window.location.hostname;
  if (!__DEV__) return undefined;
  return Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
}

/** URL backend (Render). Đổi trong app.json > expo.extra.apiUrl, hoặc đặt biến API_URL khi chạy thử (xem app.config.js). */
export const API_URL = resolveApiUrl(extra.apiUrl ?? '', devHost());
export const FEEDBACK_URL = extra.feedbackUrl ?? '';
export const SENTRY_DSN = extra.sentryDsn ?? '';
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

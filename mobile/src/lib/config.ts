// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import Constants from 'expo-constants';

type Extra = { apiUrl?: string; feedbackUrl?: string; sentryDsn?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** URL backend (Render). Đổi trong app.json > expo.extra.apiUrl rồi build lại. */
export const API_URL = (extra.apiUrl ?? '').replace(/\/$/, '');
export const FEEDBACK_URL = extra.feedbackUrl ?? '';
export const SENTRY_DSN = extra.sentryDsn ?? '';
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import * as SecureStore from 'expo-secure-store';

/**
 * Lưu phiên đăng nhập (JWT + thông tin tài khoản) trong kho bảo mật của hệ điều hành
 * (Android Keystore / iOS Keychain), không lưu ở AsyncStorage dạng chữ thường.
 * Bản web dùng localStorage: xem token.web.ts.
 */
const KEY = 'scanlinguo.session.v1';

export const sessionStore = {
  load: () => SecureStore.getItemAsync(KEY),
  save: (value: string) => SecureStore.setItemAsync(KEY, value),
  clear: () => SecureStore.deleteItemAsync(KEY),
};

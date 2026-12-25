// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/** Bản WEB của token.ts: trình duyệt không có SecureStore nên dùng localStorage (chỉ để chạy thử). */
const KEY = 'scanlinguo.session.v1';

export const sessionStore = {
  load: async () => localStorage.getItem(KEY),
  save: async (value: string) => localStorage.setItem(KEY, value),
  clear: async () => localStorage.removeItem(KEY),
};

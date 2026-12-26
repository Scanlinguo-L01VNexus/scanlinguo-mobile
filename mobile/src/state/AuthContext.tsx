// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { track } from '../lib/analytics';
import { api, ApiError, Session, setAuthToken, setUnauthorizedHandler, User } from '../lib/api';
import { API_URL } from '../lib/config';
import { notify } from '../lib/dialog';
import { sessionStore } from '../lib/token';

type AuthContextValue = {
  /** false cho đến khi đọc xong phiên đăng nhập đã lưu */
  ready: boolean;
  /** null = đang dùng không cần tài khoản (chỉ lưu trên máy) */
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Thông báo lỗi tiếng Việt cho màn đăng nhập / đăng ký. */
export function authErrorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  if (err.status === null) {
    return `Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại (máy chủ miễn phí có thể mất khoảng 1 phút để khởi động).\nMáy chủ: ${API_URL || 'chưa cấu hình'}`;
  }
  if (err.status === 404) return 'Máy chủ chưa có chức năng đăng nhập. Cần deploy backend phiên bản 1.2.0 trở lên.';
  if (err.status === 429) return 'Bạn thử quá nhiều lần. Vui lòng đợi 1 phút rồi thử lại.';
  if (err.status >= 500) return 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.';
  return err.message;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const logout = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    await sessionStore.clear().catch(() => undefined);
  }, []);

  const start = useCallback(async (session: Session) => {
    await sessionStore.save(JSON.stringify(session));
    setAuthToken(session.accessToken);
    setUser(session.user);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logout();
      notify('Phiên đăng nhập đã hết hạn', 'Hãy đăng nhập lại để xem flashcard của bạn. Các thẻ vẫn được giữ trên máy.');
    });
    (async () => {
      try {
        const raw = await sessionStore.load();
        if (raw) {
          const session = JSON.parse(raw) as Session;
          setAuthToken(session.accessToken);
          setUser(session.user);
          // Kiểm tra token còn hạn ở nền; 401 sẽ tự đăng xuất qua setUnauthorizedHandler, lỗi mạng thì giữ phiên
          api.me().then(setUser).catch(() => undefined);
        }
      } catch {
        await sessionStore.clear().catch(() => undefined);
      } finally {
        setReady(true);
      }
    })();
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    await start(await api.login({ email: email.trim(), password }));
    void track('login_completed');
  }, [start]);

  const register = useCallback(async (email: string, password: string, name?: string) => {
    await start(await api.register({ email: email.trim(), password, ...(name?.trim() ? { name: name.trim() } : {}) }));
    void track('signup_completed');
  }, [start]);

  const value = useMemo(() => ({ ready, user, login, register, logout }), [ready, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

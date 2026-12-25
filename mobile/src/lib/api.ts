// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { API_URL } from './config';

export class ApiError extends Error {
  constructor(message: string, public status: number | null) {
    super(message);
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** AuthContext gọi hàm này sau khi đăng nhập / đăng xuất; mọi request sau đó tự gắn header Authorization. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Được gọi khi server trả 401 cho một request có token (hết hạn / tài khoản không còn) để app đăng xuất. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** fetch có timeout; ném ApiError (status null = lỗi mạng / hết thời gian). */
export async function request<T>(path: string, init: RequestInit = {}, timeoutMs = 15000): Promise<T> {
  if (!API_URL) throw new ApiError('API_URL chưa được cấu hình', null);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    const text = await res.text();
    let body: { message?: unknown } | null = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      // Trang lỗi HTML (ví dụ proxy của Render khi server đang khởi động)
    }
    if (res.status === 401 && authToken && !path.startsWith('/api/auth/')) onUnauthorized?.();
    if (!res.ok) {
      const message: unknown = Array.isArray(body?.message) ? body.message[0] : body?.message;
      throw new ApiError(message?.toString() ?? `HTTP ${res.status}`, res.status);
    }
    return body as unknown as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err instanceof Error ? err.message : 'Network error', null);
  } finally {
    clearTimeout(timer);
  }
}

export type RemoteCategory = { id: string; name: string };
export type RemoteWord = {
  id: string; word: string; meaning: string; categoryId: string; example?: string; ipa?: string; topic?: string;
  reviewStatus?: 'new' | 'remembered' | 'forgotten'; createdAt: string; updatedAt?: string; photoUpdatedAt?: string;
};
export type RemotePhoto = { wordId: string; mime: string; data: string; photoUpdatedAt: string };
export type User = { id: string; email: string; name?: string; createdAt: string };
export type Session = { accessToken: string; user: User };

export const api = {
  health: () => request<{ status: string; version?: string }>('/api', {}, 60000),
  // Server khởi động chậm trên Render free -> cho phép chờ lâu hơn khi đăng nhập
  register: (body: { email: string; password: string; name?: string }) =>
    request<Session>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }, 60000),
  login: (body: { email: string; password: string }) =>
    request<Session>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }, 60000),
  me: () => request<User>('/api/auth/me'),
  listCategories: () => request<RemoteCategory[]>('/api/categories'),
  listWords: () => request<RemoteWord[]>('/api/vocabulary'),
  createCategory: (body: { name: string; description?: string }) =>
    request<RemoteCategory>('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  createWord: (body: Record<string, unknown>) => request<RemoteWord>('/api/vocabulary', { method: 'POST', body: JSON.stringify(body) }),
  updateWord: (id: string, body: Record<string, unknown>) =>
    request<RemoteWord>(`/api/vocabulary/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  uploadPhoto: (id: string, base64: string) =>
    request<{ photoUpdatedAt: string }>(`/api/vocabulary/${id}/photo`, { method: 'PUT', body: JSON.stringify({ data: base64 }) }, 60000),
  getPhoto: (id: string) => request<RemotePhoto>(`/api/vocabulary/${id}/photo`, {}, 60000),
  listDeletedWords: () => request<{ id: string; deletedAt: string }[]>('/api/vocabulary/deleted'),
  deleteWord: (id: string) => request<unknown>(`/api/vocabulary/${id}`, { method: 'DELETE' }),
  sendEvents: (events: unknown[]) => request<{ accepted: number }>('/api/events', { method: 'POST', body: JSON.stringify(events) }),
};

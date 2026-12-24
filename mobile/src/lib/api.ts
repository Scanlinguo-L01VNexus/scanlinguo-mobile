// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { API_URL } from './config';

export class ApiError extends Error {
  constructor(message: string, public status: number | null) {
    super(message);
  }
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
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    if (!res.ok) throw new ApiError(body?.message?.toString() ?? `HTTP ${res.status}`, res.status);
    return body as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err instanceof Error ? err.message : 'Network error', null);
  } finally {
    clearTimeout(timer);
  }
}

export type RemoteCategory = { id: string; name: string; deviceId?: string };
export type RemoteWord = { id: string; word: string; meaning: string; categoryId: string };

export const api = {
  health: () => request<{ status: string; version?: string }>('/api', {}, 60000),
  listCategories: (deviceId: string) => request<RemoteCategory[]>(`/api/categories?deviceId=${encodeURIComponent(deviceId)}`),
  createCategory: (body: { name: string; description?: string; deviceId: string }) =>
    request<RemoteCategory>('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  createWord: (body: Record<string, unknown>) => request<RemoteWord>('/api/vocabulary', { method: 'POST', body: JSON.stringify(body) }),
  updateWord: (id: string, body: Record<string, unknown>) =>
    request<RemoteWord>(`/api/vocabulary/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteWord: (id: string) => request<unknown>(`/api/vocabulary/${id}`, { method: 'DELETE' }),
  sendEvents: (events: unknown[]) => request<{ accepted: number }>('/api/events', { method: 'POST', body: JSON.stringify(events) }),
};

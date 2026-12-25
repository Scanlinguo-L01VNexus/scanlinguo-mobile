// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { AppState } from 'react-native';
import { api } from './api';
import { getDeviceId } from './device';
import { storage } from './storage';

type Props = Record<string, string | number | boolean>;
type QueuedEvent = { deviceId: string; name: string; props?: Props; ts: string };

const MAX_QUEUE = 500;
let queue: QueuedEvent[] = [];
let loaded = false;
let flushing = false;
let timer: ReturnType<typeof setInterval> | null = null;

async function ensureLoaded() {
  if (loaded) return;
  queue = [...(await storage.loadEvents<QueuedEvent>()), ...queue];
  loaded = true;
}

/** Ghi nhận một sự kiện sử dụng (ẩn danh). Lưu vào hàng đợi, gửi theo lô khi có mạng. */
export async function track(name: string, props?: Props) {
  try {
    const deviceId = await getDeviceId();
    await ensureLoaded();
    queue.push({ deviceId, name, props, ts: new Date().toISOString() });
    if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
    await storage.saveEvents(queue);
    if (queue.length >= 10) void flush();
  } catch {
    // Analytics không bao giờ được làm hỏng trải nghiệm chính
  }
}

export async function flush() {
  if (flushing) return;
  flushing = true;
  try {
    await ensureLoaded();
    while (queue.length) {
      const batch = queue.slice(0, 100);
      await api.sendEvents(batch);
      queue = queue.slice(batch.length);
      await storage.saveEvents(queue);
    }
  } catch {
    // Giữ lại hàng đợi, thử lại lần sau (offline / server ngủ)
  } finally {
    flushing = false;
  }
}

export function startAnalytics() {
  if (timer) return;
  timer = setInterval(() => void flush(), 30000);
  AppState.addEventListener('change', state => {
    if (state === 'background') void flush();
  });
}

export const pendingEventCount = () => queue.length;

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityLog, Flashcard } from './types';

const KEYS = {
  cards: 'scanlinguo.cards.v1',
  activity: 'scanlinguo.activity.v1',
  onboarded: 'scanlinguo.onboarded.v1',
  device: 'scanlinguo.device.v1',
  events: 'scanlinguo.events.v1',
  remoteCategory: 'scanlinguo.remoteCategory.v1',
  /** remoteId của các thẻ đã xóa trên máy nhưng chưa xóa được trên server (offline) */
  pendingDeletes: 'scanlinguo.pendingDeletes.v1',
} as const;

/** Dữ liệu của từng tài khoản được lưu riêng; null = dùng không cần tài khoản. */
const scoped = (key: string, userId: string | null) => (userId ? `${key}:${userId}` : key);

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    // Dữ liệu hỏng thì dùng giá trị mặc định thay vì làm crash app
    return fallback;
  }
}
const writeJson = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

export const storage = {
  loadCards: (userId: string | null) => readJson<Flashcard[]>(scoped(KEYS.cards, userId), []),
  saveCards: (userId: string | null, cards: Flashcard[]) => writeJson(scoped(KEYS.cards, userId), cards),
  loadActivity: (userId: string | null) => readJson<ActivityLog>(scoped(KEYS.activity, userId), { days: [], answers: [] }),
  saveActivity: (userId: string | null, log: ActivityLog) => writeJson(scoped(KEYS.activity, userId), log),
  isOnboarded: async () => (await AsyncStorage.getItem(KEYS.onboarded)) === '1',
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, '1'),
  getItem: (key: keyof typeof KEYS) => AsyncStorage.getItem(KEYS[key]),
  setItem: (key: keyof typeof KEYS, value: string) => AsyncStorage.setItem(KEYS[key], value),
  loadEvents: <T>() => readJson<T[]>(KEYS.events, []),
  saveEvents: (events: unknown[]) => writeJson(KEYS.events, events),
  loadPendingDeletes: (userId: string | null) => readJson<string[]>(scoped(KEYS.pendingDeletes, userId), []),
  savePendingDeletes: (userId: string | null, ids: string[]) => writeJson(scoped(KEYS.pendingDeletes, userId), ids),
  /** Xóa kho khách sau khi thẻ đã chuyển vào tài khoản. */
  clearGuest: () => AsyncStorage.multiRemove([KEYS.cards, KEYS.activity, KEYS.pendingDeletes]),
  /** Xóa dữ liệu học của MỌI tài khoản trên máy (giữ mã thiết bị, trạng thái giới thiệu và các lệnh xóa đang chờ gửi). */
  clearAll: async () => {
    const owned = [KEYS.cards, KEYS.activity];
    const all = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove([
      ...all.filter(k => owned.some(o => k === o || k.startsWith(`${o}:`))), KEYS.events, KEYS.remoteCategory,
    ]);
  },
};

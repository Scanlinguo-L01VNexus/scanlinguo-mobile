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
  loadCards: () => readJson<Flashcard[]>(KEYS.cards, []),
  saveCards: (cards: Flashcard[]) => writeJson(KEYS.cards, cards),
  loadActivity: () => readJson<ActivityLog>(KEYS.activity, { days: [], answers: [] }),
  saveActivity: (log: ActivityLog) => writeJson(KEYS.activity, log),
  isOnboarded: async () => (await AsyncStorage.getItem(KEYS.onboarded)) === '1',
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, '1'),
  getItem: (key: keyof typeof KEYS) => AsyncStorage.getItem(KEYS[key]),
  setItem: (key: keyof typeof KEYS, value: string) => AsyncStorage.setItem(KEYS[key], value),
  loadEvents: <T>() => readJson<T[]>(KEYS.events, []),
  saveEvents: (events: unknown[]) => writeJson(KEYS.events, events),
  loadPendingDeletes: () => readJson<string[]>(KEYS.pendingDeletes, []),
  savePendingDeletes: (ids: string[]) => writeJson(KEYS.pendingDeletes, ids),
  clearAll: () =>
    AsyncStorage.multiRemove(
      Object.values(KEYS).filter(k => k !== KEYS.device && k !== KEYS.onboarded && k !== KEYS.pendingDeletes),
    ),
};

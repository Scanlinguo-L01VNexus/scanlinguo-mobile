import { loadLibrary } from '../library';
import { storage } from '../storage';
import { Flashcard } from '../types';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (k: string) => mockStore.get(k) ?? null,
    setItem: async (k: string, v: string) => void mockStore.set(k, v),
    getAllKeys: async () => [...mockStore.keys()],
    multiRemove: async (keys: string[]) => keys.forEach(k => mockStore.delete(k)),
  },
}));
jest.mock('../photos', () => ({ deletePhoto: jest.fn() }));

const card = (id: string, word: string) => ({ id, word, photoUri: '', remoteId: null }) as Flashcard;
const words = async (userId: string | null) => (await loadLibrary(userId)).cards.map(c => c.word);

describe('loadLibrary: mỗi tài khoản một kho thẻ', () => {
  beforeEach(() => mockStore.clear());

  it('does not show or copy the cards of account A in account B', async () => {
    await storage.saveCards('A', [card('1', 'Mug')]);
    expect(await words(null)).toEqual([]);
    expect(await words('B')).toEqual([]);
    expect(await words('A')).toEqual(['Mug']);
  });

  it('moves guest cards into the first account that logs in, and only that one', async () => {
    await storage.saveCards(null, [card('1', 'Pen')]);
    await storage.saveActivity(null, { days: ['2026-12-26'], answers: [] });
    expect(await words('A')).toEqual(['Pen']);
    expect(await words(null)).toEqual([]);
    expect(await words('B')).toEqual([]);
    expect((await loadLibrary('A')).activity.days).toEqual(['2026-12-26']);
  });

  it('clearAll removes the cards of every account but keeps the device id', async () => {
    await storage.saveCards('A', [card('1', 'Mug')]);
    await storage.saveCards(null, [card('2', 'Pen')]);
    await storage.setItem('device', 'd1');
    await storage.clearAll();
    expect([await words('A'), await words(null)]).toEqual([[], []]);
    expect(await storage.getItem('device')).toBe('d1');
  });
});

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { track } from '../lib/analytics';
import { uuid } from '../lib/id';
import { deleteAllPhotos, deletePhoto, persistPhoto } from '../lib/photos';
import { applyAnswer } from '../lib/review';
import { dayKey } from '../lib/stats';
import { storage } from '../lib/storage';
import { detachFromAccount } from '../lib/merge';
import { deleteRemote, forgetRemoteCategory, syncCards } from '../lib/sync';
import { ActivityLog, Flashcard } from '../lib/types';
import { useAuth } from './AuthContext';

export type NewCardInput = Pick<Flashcard, 'word' | 'ipa' | 'meaning' | 'example' | 'exampleVi' | 'topic' | 'dictionaryId'> & {
  sourcePhotoUri: string;
};

type SyncState = { running: boolean; lastAt: string | null; lastError: boolean };
export type SyncSummary = { synced: number; failed: number; pulled: number; photosUp: number; photosDown: number; removed: number };
const NOTHING: SyncSummary = { synced: 0, failed: 0, pulled: 0, photosUp: 0, photosDown: 0, removed: 0 };

type CardsContextValue = {
  ready: boolean;
  cards: Flashcard[];
  activity: ActivityLog;
  sync: SyncState;
  addCard: (input: NewCardInput) => Promise<Flashcard>;
  removeCard: (id: string) => Promise<void>;
  answer: (id: string, remembered: boolean) => Promise<void>;
  findDuplicate: (word: string) => Flashcard | undefined;
  /** Không làm gì khi chưa đăng nhập (dữ liệu chỉ lưu trên máy). */
  syncNow: () => Promise<SyncSummary>;
  resetAll: () => Promise<void>;
};

const CardsContext = createContext<CardsContextValue | null>(null);

export function CardsProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [activity, setActivity] = useState<ActivityLog>({ days: [], answers: [] });
  const [sync, setSync] = useState<SyncState>({ running: false, lastAt: null, lastError: false });
  const cardsRef = useRef<Flashcard[]>([]);
  const activityRef = useRef<ActivityLog>(activity);

  useEffect(() => {
    (async () => {
      const [c, a] = await Promise.all([storage.loadCards(), storage.loadActivity()]);
      cardsRef.current = c;
      activityRef.current = a;
      setCards(c);
      setActivity(a);
      setReady(true);
    })();
  }, []);

  const commitCards = useCallback(async (next: Flashcard[]) => {
    cardsRef.current = next;
    setCards(next);
    await storage.saveCards(next);
  }, []);

  const markActive = useCallback(async (extra?: Partial<ActivityLog>) => {
    const today = dayKey(new Date());
    const prev = activityRef.current;
    const next: ActivityLog = {
      days: prev.days.includes(today) ? prev.days : [...prev.days, today].slice(-400),
      answers: [...prev.answers, ...(extra?.answers ?? [])].slice(-2000),
    };
    activityRef.current = next;
    setActivity(next);
    await storage.saveActivity(next);
  }, []);

  const { ready: authReady, user } = useAuth();
  const userIdRef = useRef<string | null>(null);
  userIdRef.current = user?.id ?? null;

  const syncing = useRef(false);
  const syncNow = useCallback(async () => {
    const userId = userIdRef.current;
    if (!userId || syncing.current) return NOTHING;
    syncing.current = true;
    setSync(s => ({ ...s, running: true }));
    try {
      const snapshot = new Map(cardsRef.current.map(c => [c.id, c]));
      const result = await syncCards(cardsRef.current, userId);
      // Đăng xuất trong lúc đang đồng bộ: bỏ kết quả, không gắn thẻ vào tài khoản cũ
      if (userIdRef.current !== userId) return NOTHING;
      // Gộp vào danh sách mới nhất: người dùng có thể đã thêm/ôn/xóa thẻ trong lúc đồng bộ
      const byId = new Map(result.cards.map(c => [c.id, c]));
      // Thẻ đã xóa trên máy khác: bỏ khỏi máy này cùng file ảnh
      const removed = new Set(result.removed);
      for (const c of cardsRef.current) if (removed.has(c.id) && c.photoUri) deletePhoto(c.photoUri);
      const merged = cardsRef.current.filter(c => !removed.has(c.id)).map(c => {
        const r = byId.get(c.id);
        if (!r) return c; // thẻ mới tạo trong lúc đồng bộ
        const changedMeanwhile = snapshot.get(c.id) !== c;
        if (!changedMeanwhile) return r;
        // Giữ thay đổi ôn tập mới trên máy, nhận liên kết và ảnh từ lần đồng bộ
        return { ...c, remoteId: r.remoteId, dirty: true, photoUri: r.photoUri, photoPending: r.photoPending, photoVersion: r.photoVersion };
      });
      // Thẻ mới kéo từ tài khoản về (không có trong danh sách lúc bắt đầu)
      const pulled = result.cards.filter(c => !snapshot.has(c.id));
      // Thẻ bị xóa trong lúc đồng bộ nhưng vừa tải ảnh về: xóa file ảnh mồ côi
      const kept = new Set(merged.map(c => c.id));
      for (const r of result.cards) {
        if (snapshot.has(r.id) && !kept.has(r.id) && !removed.has(r.id) && r.photoUri !== snapshot.get(r.id)?.photoUri) deletePhoto(r.photoUri);
      }
      await commitCards([...merged, ...pulled]);
      setSync({ running: false, lastAt: new Date().toISOString(), lastError: result.failed > 0 });
      return {
        synced: result.synced, failed: result.failed, pulled: result.pulled,
        photosUp: result.photosUp, photosDown: result.photosDown, removed: result.removed.length,
      };
    } finally {
      syncing.current = false;
      setSync(s => ({ ...s, running: false }));
    }
  }, [commitCards]);

  // Đăng nhập -> đồng bộ ngay (kéo thẻ từ tài khoản về, đẩy thẻ trên máy lên).
  // Đăng xuất -> thẻ ở lại máy như dữ liệu khách, gỡ liên kết với tài khoản cũ.
  const prevUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!ready || !authReady) return;
    const id = user?.id ?? null;
    const prev = prevUserId.current;
    prevUserId.current = id;
    if (id && id !== prev) void syncNow();
    if (prev && !id) {
      void forgetRemoteCategory();
      void commitCards(detachFromAccount(cardsRef.current));
      setSync({ running: false, lastAt: null, lastError: false });
    }
  }, [ready, authReady, user?.id, syncNow, commitCards]);

  // Quay lại app (từ nền, hoặc chuyển lại tab trên web) -> đồng bộ để nhận thẻ thêm/xóa trên máy khác
  const lastAutoSync = useRef(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active' || !userIdRef.current || Date.now() - lastAutoSync.current < 20000) return;
      lastAutoSync.current = Date.now();
      void syncNow();
    });
    return () => sub.remove();
  }, [syncNow]);

  const addCard = useCallback(async (input: NewCardInput) => {
    const id = uuid();
    const photoUri = await persistPhoto(input.sourcePhotoUri, id);
    const card: Flashcard = {
      id, word: input.word.trim(), ipa: input.ipa, meaning: input.meaning.trim(), example: input.example,
      exampleVi: input.exampleVi, topic: input.topic, dictionaryId: input.dictionaryId, photoUri,
      status: 'new', reviewCount: 0, rememberedCount: 0, createdAt: new Date().toISOString(),
      lastReviewedAt: null, remoteId: null, dirty: true, photoPending: true, photoVersion: null,
    };
    await commitCards([card, ...cardsRef.current]);
    await markActive();
    void syncNow();
    return card;
  }, [commitCards, markActive, syncNow]);

  const removeCard = useCallback(async (id: string) => {
    const card = cardsRef.current.find(c => c.id === id);
    if (!card) return;
    await commitCards(cardsRef.current.filter(c => c.id !== id));
    deletePhoto(card.photoUri);
    void deleteRemote(card);
    void track('flashcard_deleted');
  }, [commitCards]);

  const answer = useCallback(async (id: string, remembered: boolean) => {
    const at = new Date().toISOString();
    await commitCards(cardsRef.current.map(c => (c.id === id ? applyAnswer(c, remembered, at) : c)));
    await markActive({ answers: [{ cardId: id, remembered, at }] });
  }, [commitCards, markActive]);

  const findDuplicate = useCallback(
    (word: string) => cardsRef.current.find(c => c.word.toLowerCase() === word.trim().toLowerCase()),
    [],
  );

  const resetAll = useCallback(async () => {
    deleteAllPhotos();
    await storage.clearAll();
    cardsRef.current = [];
    activityRef.current = { days: [], answers: [] };
    setCards([]);
    setActivity({ days: [], answers: [] });
  }, []);

  const value = useMemo(
    () => ({ ready, cards, activity, sync, addCard, removeCard, answer, findDuplicate, syncNow, resetAll }),
    [ready, cards, activity, sync, addCard, removeCard, answer, findDuplicate, syncNow, resetAll],
  );
  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>;
}

export function useCards() {
  const ctx = useContext(CardsContext);
  if (!ctx) throw new Error('useCards must be used inside CardsProvider');
  return ctx;
}

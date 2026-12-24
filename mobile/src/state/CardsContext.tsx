// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { track } from '../lib/analytics';
import { uuid } from '../lib/id';
import { deleteAllPhotos, deletePhoto, persistPhoto } from '../lib/photos';
import { applyAnswer } from '../lib/review';
import { dayKey } from '../lib/stats';
import { storage } from '../lib/storage';
import { deleteRemote, syncCards } from '../lib/sync';
import { ActivityLog, Flashcard } from '../lib/types';

export type NewCardInput = Pick<Flashcard, 'word' | 'ipa' | 'meaning' | 'example' | 'exampleVi' | 'topic' | 'dictionaryId'> & {
  sourcePhotoUri: string;
};

type SyncState = { running: boolean; lastAt: string | null; lastError: boolean };

type CardsContextValue = {
  ready: boolean;
  cards: Flashcard[];
  activity: ActivityLog;
  sync: SyncState;
  addCard: (input: NewCardInput) => Promise<Flashcard>;
  removeCard: (id: string) => Promise<void>;
  answer: (id: string, remembered: boolean) => Promise<void>;
  findDuplicate: (word: string) => Flashcard | undefined;
  syncNow: () => Promise<{ synced: number; failed: number }>;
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

  const syncing = useRef(false);
  const syncNow = useCallback(async () => {
    if (syncing.current) return { synced: 0, failed: 0 };
    syncing.current = true;
    setSync(s => ({ ...s, running: true }));
    try {
      const result = await syncCards(cardsRef.current);
      // Gộp vào danh sách mới nhất: người dùng có thể đã ôn/xóa thẻ trong lúc đồng bộ
      const byId = new Map(result.cards.map(c => [c.id, c]));
      const merged = cardsRef.current.map(c => {
        const r = byId.get(c.id);
        if (!r) return c;
        const changedMeanwhile = c.reviewCount !== r.reviewCount || c.status !== r.status;
        return { ...c, remoteId: r.remoteId, dirty: r.dirty || changedMeanwhile };
      });
      await commitCards(merged);
      setSync({ running: false, lastAt: new Date().toISOString(), lastError: result.failed > 0 });
      return { synced: result.synced, failed: result.failed };
    } finally {
      syncing.current = false;
      setSync(s => ({ ...s, running: false }));
    }
  }, [commitCards]);

  const addCard = useCallback(async (input: NewCardInput) => {
    const id = uuid();
    const photoUri = persistPhoto(input.sourcePhotoUri, id);
    const card: Flashcard = {
      id, word: input.word.trim(), ipa: input.ipa, meaning: input.meaning.trim(), example: input.example,
      exampleVi: input.exampleVi, topic: input.topic, dictionaryId: input.dictionaryId, photoUri,
      status: 'new', reviewCount: 0, rememberedCount: 0, createdAt: new Date().toISOString(),
      lastReviewedAt: null, remoteId: null, dirty: true,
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

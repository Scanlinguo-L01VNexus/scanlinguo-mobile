import { applyAnswer, buildQueue } from '../review';
import { currentStreak, dayKey, rememberRate, topicBreakdown, wordsPerDay } from '../stats';
import { Flashcard } from '../types';

const card = (over: Partial<Flashcard>): Flashcard => ({
  id: Math.random().toString(), word: 'Mug', ipa: '/mʌɡ/', meaning: 'Cái cốc', example: '', exampleVi: '',
  topic: 'household', dictionaryId: 'mug', photoUri: 'file://x.jpg', status: 'new', reviewCount: 0,
  rememberedCount: 0, createdAt: '2026-12-21T03:00:00.000Z', lastReviewedAt: null, remoteId: null, dirty: true, ...over,
});

const today = new Date(2026, 11, 21, 12, 0, 0);
const daysAgo = (n: number) => dayKey(new Date(2026, 11, 21 - n, 12));

describe('currentStreak', () => {
  it('counts consecutive days ending today', () => {
    expect(currentStreak([daysAgo(0), daysAgo(1), daysAgo(2), daysAgo(4)], today)).toBe(3);
  });
  it('keeps the streak alive if the user has not studied yet today', () => {
    expect(currentStreak([daysAgo(1), daysAgo(2)], today)).toBe(2);
  });
  it('is zero after a missed day', () => {
    expect(currentStreak([daysAgo(2), daysAgo(3)], today)).toBe(0);
  });
});

describe('rememberRate', () => {
  const log = {
    days: [],
    answers: [
      { cardId: 'a', remembered: true, at: new Date(2026, 11, 20).toISOString() },
      { cardId: 'b', remembered: false, at: new Date(2026, 11, 19).toISOString() },
      { cardId: 'c', remembered: true, at: new Date(2026, 10, 1).toISOString() },
    ],
  };
  it('uses only answers inside the period', () => {
    expect(rememberRate(log, 'week', today)).toBe(0.5);
    expect(rememberRate(log, 'all', today)).toBeCloseTo(2 / 3);
  });
  it('returns null when there is no data', () => {
    expect(rememberRate({ days: [], answers: [] }, 'week', today)).toBeNull();
  });
});

describe('wordsPerDay / topicBreakdown', () => {
  it('buckets saved cards into the last 7 days', () => {
    const cards = [
      card({ createdAt: new Date(2026, 11, 21, 9).toISOString() }),
      card({ createdAt: new Date(2026, 11, 21, 10).toISOString() }),
      card({ createdAt: new Date(2026, 11, 18, 10).toISOString(), topic: 'tech' }),
    ];
    const week = wordsPerDay(cards, today);
    expect(week).toHaveLength(7);
    expect(week[6]).toMatchObject({ key: daysAgo(0), count: 2, label: 'T2' });
    expect(week[3].count).toBe(1);
    expect(topicBreakdown(cards)).toEqual([{ topic: 'household', count: 2 }, { topic: 'tech', count: 1 }]);
  });
});

describe('review queue', () => {
  it('puts forgotten cards first, then new, then remembered (oldest review first)', () => {
    const q = buildQueue([
      card({ id: 'rem-new', status: 'remembered', lastReviewedAt: '2026-12-20T00:00:00Z' }),
      card({ id: 'new', status: 'new' }),
      card({ id: 'forgot', status: 'forgotten' }),
      card({ id: 'rem-old', status: 'remembered', lastReviewedAt: '2026-12-01T00:00:00Z' }),
    ]);
    expect(q.map(c => c.id)).toEqual(['forgot', 'new', 'rem-old', 'rem-new']);
  });

  it('applyAnswer updates status, counters and marks the card for sync', () => {
    const c = applyAnswer(card({ dirty: false }), false, '2026-12-21T05:00:00Z');
    expect(c).toMatchObject({ status: 'forgotten', reviewCount: 1, rememberedCount: 0, dirty: true, lastReviewedAt: '2026-12-21T05:00:00Z' });
    expect(applyAnswer(c, true).rememberedCount).toBe(1);
  });
});

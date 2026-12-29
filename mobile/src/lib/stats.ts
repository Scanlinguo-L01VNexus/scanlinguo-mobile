// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ActivityLog, Flashcard } from './types';

export const dayKey = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (date: Date, n: number) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + n);
  return copy;
};

/** Chuỗi ngày học liên tiếp, tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học). */
export function currentStreak(days: string[], today = new Date()): number {
  const set = new Set(days);
  let cursor = set.has(dayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (set.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export type Period = 'week' | 'month' | 'all';

export function periodStart(period: Period, today = new Date()): Date | null {
  if (period === 'all') return null;
  const start = addDays(today, period === 'week' ? -6 : -29);
  start.setHours(0, 0, 0, 0);
  return start;
}

/** Tỷ lệ ghi nhớ = số lần bấm “Đã nhớ” / tổng số lần trả lời trong kỳ. */
export function rememberRate(log: ActivityLog, period: Period, today = new Date()): number | null {
  const start = periodStart(period, today);
  const answers = log.answers.filter(a => !start || new Date(a.at) >= start);
  if (!answers.length) return null;
  return answers.filter(a => a.remembered).length / answers.length;
}

/** Số từ mới lưu mỗi ngày trong 7 ngày gần nhất (T2…CN theo thứ tự thời gian). */
export function wordsPerDay(cards: Flashcard[], today = new Date()) {
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const key = dayKey(date);
    return { key, label: labels[date.getDay()], count: cards.filter(c => dayKey(new Date(c.createdAt)) === key).length };
  });
}

export type ChartBar = { key: string; label: string; count: number };

const MONTH_BARS = 5;
const DAYS_PER_BAR = 6; // 5 cột x 6 ngày = đúng 30 ngày của periodStart('month')
const ALL_MONTHS = 6;

/**
 * Các cột của biểu đồ "Số từ đã học", cột cuối luôn chứa hôm nay:
 * - Tuần: 7 cột, mỗi cột một ngày.
 * - Tháng: 5 cột, mỗi cột 6 ngày (đủ 30 ngày gần nhất).
 * - Tất cả: 6 tháng gần nhất, mỗi cột một tháng.
 */
export function chartBars(cards: Flashcard[], period: Period, today = new Date()): ChartBar[] {
  if (period === 'week') return wordsPerDay(cards, today);

  if (period === 'month') {
    return Array.from({ length: MONTH_BARS }, (_, i) => {
      const last = addDays(today, -(MONTH_BARS - 1 - i) * DAYS_PER_BAR);
      const first = addDays(last, 1 - DAYS_PER_BAR);
      const [from, to] = [dayKey(first), dayKey(last)];
      const sameMonth = first.getMonth() === last.getMonth();
      return {
        key: from,
        label: `${first.getDate()}${sameMonth ? '' : `/${first.getMonth() + 1}`}–${last.getDate()}/${last.getMonth() + 1}`,
        count: cards.filter(c => { const k = dayKey(new Date(c.createdAt)); return k >= from && k <= to; }).length,
      };
    });
  }

  return Array.from({ length: ALL_MONTHS }, (_, i) => {
    const key = dayKey(new Date(today.getFullYear(), today.getMonth() - (ALL_MONTHS - 1 - i), 1)).slice(0, 7);
    return {
      key,
      label: `Th ${Number(key.slice(5))}`,
      count: cards.filter(c => dayKey(new Date(c.createdAt)).startsWith(key)).length,
    };
  });
}

export function cardsInPeriod(cards: Flashcard[], period: Period, today = new Date()) {
  const start = periodStart(period, today);
  return cards.filter(c => !start || new Date(c.createdAt) >= start);
}

export function topicBreakdown(cards: Flashcard[]) {
  const counts = new Map<string, number>();
  for (const c of cards) counts.set(c.topic, (counts.get(c.topic) ?? 0) + 1);
  return [...counts.entries()].map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count);
}

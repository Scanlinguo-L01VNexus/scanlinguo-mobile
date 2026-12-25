import { DICTIONARY, isDetectable } from '../../data/dictionary';
import { MLKIT_LABELS } from '../../data/mlkitLabels';
import { matchLabels, normalize, searchDictionary } from '../matching';

describe('matchLabels', () => {
  it('maps an ML Kit label to the dictionary entry (Cup -> Mug)', () => {
    const r = matchLabels([{ text: 'Tableware', confidence: 0.92 }, { text: 'Cup', confidence: 0.81 }]);
    expect(r.kind).toBe('match');
    if (r.kind === 'match') {
      expect(r.best.entry.id).toBe('mug');
      expect(r.best.confidence).toBeCloseTo(0.81);
    }
  });

  it('ignores generic labels and picks the most confident supported object', () => {
    const r = matchLabels([
      { text: 'Room', confidence: 0.95 },
      { text: 'Laptop', confidence: 0.7 },
      { text: 'Desk', confidence: 0.76 },
    ]);
    expect(r.kind === 'match' && r.best.entry.id).toBe('desk');
    expect(r.kind === 'match' && r.alternatives.map(a => a.entry.id)).toEqual(['laptop']);
  });

  it('is case-insensitive and de-duplicates aliases of the same word', () => {
    const r = matchLabels([{ text: 'mobile phone', confidence: 0.9 }, { text: 'Smartphone', confidence: 0.85 }]);
    expect(r.kind === 'match' && r.best.entry.id).toBe('phone');
    expect(r.kind === 'match' && r.alternatives).toEqual([]);
  });

  it('returns unsupported for a confident label outside the dictionary', () => {
    const r = matchLabels([{ text: 'Saxophone', confidence: 0.88 }]);
    expect(r).toEqual({ kind: 'unsupported', label: 'Saxophone', confidence: 0.88 });
  });

  it('marks low-confidence dictionary matches as uncertain so the user must confirm', () => {
    const r = matchLabels([{ text: 'Plant', confidence: 0.3 }]);
    expect(r.kind === 'match' && r.best.entry.id).toBe('plant');
    expect(r.kind === 'match' && r.confident).toBe(false);
    const sure = matchLabels([{ text: 'Plant', confidence: 0.9 }]);
    expect(sure.kind === 'match' && sure.confident).toBe(true);
  });

  it('regression: a pen lying on paper is not reported as Book', () => {
    // Nhãn ML Kit thực tế khi chụp cây bút trên giấy: ML Kit không có nhãn "Pen", chỉ thấy giấy/nền
    const r = matchLabels([{ text: 'Paper', confidence: 0.82 }, { text: 'Monochrome', confidence: 0.64 }]);
    expect(r).toEqual({ kind: 'none' });
  });

  it('recognizes newly added everyday words (Motorcycle, Helmet)', () => {
    expect(matchLabels([{ text: 'Motorcycle', confidence: 0.9 }]).kind === 'match').toBe(true);
    const r = matchLabels([{ text: 'Vehicle', confidence: 0.95 }, { text: 'Helmet', confidence: 0.88 }]);
    expect(r.kind === 'match' && r.best.entry.id).toBe('car');
    expect(r.kind === 'match' && r.alternatives.map(a => a.entry.id)).toContain('helmet');
  });

  it('returns none when nothing useful is detected', () => {
    expect(matchLabels([])).toEqual({ kind: 'none' });
    expect(matchLabels([{ text: 'Room', confidence: 0.99 }, { text: 'Gadget', confidence: 0.2 }])).toEqual({ kind: 'none' });
  });
});

describe('dictionary', () => {
  it('has unique ids and complete learning content', () => {
    const ids = DICTIONARY.map(d => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DICTIONARY) {
      expect(d.ipa).toMatch(/^\/.+\/$/);
      expect(d.meaning.length).toBeGreaterThan(1);
      expect(d.example.toLowerCase()).toContain(d.word.toLowerCase().slice(0, 3));
      expect(d.labels.length).toBeGreaterThan(0);
    }
  });

  it('every alias of a detectable word that ML Kit can return maps to only one word', () => {
    const owner = new Map<string, string>();
    for (const d of DICTIONARY) {
      for (const l of d.labels.filter(x => MLKIT_LABELS.has(x))) {
        expect(owner.get(l) ?? d.id).toBe(d.id);
        owner.set(l, d.id);
      }
    }
  });

  it('most dictionary words can be detected automatically by ML Kit', () => {
    const detectable = DICTIONARY.filter(isDetectable);
    expect(detectable.length).toBeGreaterThanOrEqual(45);
    // Các từ ML Kit model mặc định không có nhãn: chỉ chọn tay (giới hạn đã biết, ghi trong báo cáo)
    expect(DICTIONARY.filter(d => !isDetectable(d)).map(d => d.id)).toEqual(
      expect.arrayContaining(['pen', 'bottle', 'keyboard', 'scissors']),
    );
  });

  it('searches in English and in Vietnamese without diacritics', () => {
    expect(searchDictionary('lap').map(d => d.id)).toContain('laptop');
    expect(searchDictionary('cai coc').map(d => d.id)).toContain('mug');
    expect(normalize('Đồng hồ')).toBe('dong ho');
  });
});

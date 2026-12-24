import { DICTIONARY } from '../../data/dictionary';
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

  it('still proposes low-confidence dictionary matches for user confirmation', () => {
    const r = matchLabels([{ text: 'Plant', confidence: 0.3 }]);
    expect(r.kind === 'match' && r.best.entry.id).toBe('plant');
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

  it('searches in English and in Vietnamese without diacritics', () => {
    expect(searchDictionary('lap').map(d => d.id)).toContain('laptop');
    expect(searchDictionary('cai coc').map(d => d.id)).toContain('mug');
    expect(normalize('Đồng hồ')).toBe('dong ho');
  });
});

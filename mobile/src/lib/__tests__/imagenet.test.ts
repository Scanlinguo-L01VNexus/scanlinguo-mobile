import { DICTIONARY } from '../../data/dictionary';
import { IMAGENET_CLASSES } from '@tensorflow-models/mobilenet/dist/imagenet_classes';
import { IMAGENET_MAP, imagenetToLabel, predictionsToLabels } from '../imagenet';
import { matchLabels } from '../matching';

describe('ImageNet -> Scanlinguo (bản web)', () => {
  it('maps objects that ML Kit cannot see (pen, bottle, keyboard)', () => {
    expect(imagenetToLabel('ballpoint, ballpoint pen, ballpen, Biro')).toBe('Pen');
    expect(imagenetToLabel('water bottle')).toBe('Bottle');
    expect(imagenetToLabel('computer keyboard, keypad')).toBe('Keyboard');
  });

  it('groups dog breeds and sums their probability', () => {
    const labels = predictionsToLabels([
      { className: 'golden retriever', probability: 0.4 },
      { className: 'Labrador retriever', probability: 0.3 },
      { className: 'tennis ball', probability: 0.1 },
    ]);
    expect(labels[0]).toMatchObject({ text: 'Dog' });
    expect(labels[0].confidence).toBeCloseTo(0.7);
  });

  it('every mapped word exists in the dictionary and a pen photo now matches Pen', () => {
    const words = new Set(DICTIONARY.map(d => d.word));
    for (const name of ['ballpoint', 'coffee mug', 'moped', 'crash helmet', 'tabby', 'pot', 'jean']) {
      expect(words.has(imagenetToLabel(name))).toBe(true);
    }
    const r = matchLabels(predictionsToLabels([{ className: 'ballpoint, ballpoint pen, ballpen, Biro', probability: 0.71 }]));
    expect(r.kind === 'match' && r.best.entry.id).toBe('pen');
  });

  it('every ImageNet name in the map is real and points to a dictionary word', () => {
    const real = new Set(Object.values(IMAGENET_CLASSES).map(c => String(c).split(',')[0].trim().toLowerCase()));
    const words = new Set(DICTIONARY.map(d => d.word));
    for (const [name, word] of Object.entries(IMAGENET_MAP)) {
      expect([name, real.has(name)]).toEqual([name, true]);
      expect([word, words.has(word)]).toEqual([word, true]);
    }
  });

  it('recognizes specific fruits instead of the general word Fruit', () => {
    const r = matchLabels(predictionsToLabels([{ className: 'banana', probability: 0.9 }]));
    expect(r.kind === 'match' && r.best.entry.id).toBe('banana');
  });

  it('keeps unknown classes as "Có thể là …" candidates', () => {
    expect(imagenetToLabel('sax, saxophone')).toBe('Sax');
  });
});

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import type { RemoteWord } from '../api';
import { adoptGuestActivity, adoptGuestCards, mergeRemote, needsPhotoDownload, needsPhotoUpload } from '../merge';
import { Flashcard } from '../types';

const card = (over: Partial<Flashcard>): Flashcard => ({
  id: 'local-1', word: 'Mug', ipa: '/mʌɡ/', meaning: 'Cái cốc', example: '', exampleVi: '', topic: 'household',
  dictionaryId: 'mug', photoUri: 'file://mug.jpg', status: 'new', reviewCount: 0, rememberedCount: 0,
  createdAt: '2026-12-21T03:00:00.000Z', lastReviewedAt: null, remoteId: null, dirty: true, ...over,
});
const word = (over: Partial<RemoteWord>): RemoteWord => ({
  id: 'r1', word: 'Mug', meaning: 'Cái cốc', categoryId: 'c1', createdAt: '2026-12-20T03:00:00.000Z', ...over,
});
let n = 0;
const newId = () => `new-${++n}`;

describe('mergeRemote', () => {
  beforeEach(() => { n = 0; });

  it('adds words from the account as new cards without a photo, filling details from the dictionary', () => {
    const [c] = mergeRemote([], [word({ id: 'r9', word: 'Mug', meaning: 'Cốc', reviewStatus: 'remembered' })], newId);
    expect(c).toMatchObject({
      id: 'new-1', remoteId: 'r9', dirty: false, photoUri: '', status: 'remembered', meaning: 'Cốc',
      dictionaryId: 'mug', topic: 'household', ipa: '/mʌɡ/',
    });
    expect(c.exampleVi).not.toBe('');
  });

  it('links an unsynced local card to a server word with the same text instead of duplicating it', () => {
    const local = card({ word: 'mug ', remoteId: null, dirty: true });
    const out = mergeRemote([local], [word({ id: 'r1', word: 'Mug' })], newId);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: 'local-1', remoteId: 'r1', dirty: true, photoUri: 'file://mug.jpg' });
  });

  it('keeps local edits that have not been sent yet', () => {
    const local = card({ remoteId: 'r1', dirty: true, status: 'forgotten' });
    const [c] = mergeRemote([local], [word({ id: 'r1', reviewStatus: 'remembered' })], newId);
    expect(c.status).toBe('forgotten');
    expect(c.dirty).toBe(true);
  });

  it('takes the newer server state for cards that are already in sync', () => {
    const local = card({ remoteId: 'r1', dirty: false, status: 'new' });
    const [c] = mergeRemote([local], [word({ id: 'r1', meaning: 'Cái ly', reviewStatus: 'remembered' })], newId);
    expect(c).toMatchObject({ status: 'remembered', meaning: 'Cái ly', photoUri: 'file://mug.jpg', dirty: false });
  });

  it('never deletes a local card that is missing on the server: it is uploaded again', () => {
    const local = card({ remoteId: 'gone', dirty: false });
    const [c] = mergeRemote([local], [], newId);
    expect(c).toMatchObject({ id: 'local-1', remoteId: null, dirty: true });
  });

  it('keeps cards that exist only on the device', () => {
    const local = card({ word: 'Chair', remoteId: null });
    const out = mergeRemote([local], [word({ id: 'r1', word: 'Mug' })], newId);
    expect(out.map(c => c.word)).toEqual(['Chair', 'Mug']);
  });
});

describe('adoptGuestCards', () => {
  it('adds guest cards to the account and keeps the account card for the same word', () => {
    const own = [card({ id: 'own', word: 'Mug', remoteId: 'r1' })];
    const out = adoptGuestCards(own, [card({ id: 'g1', word: 'mug ' }), card({ id: 'g2', word: 'Pen' })]);
    expect(out.cards.map(c => c.id)).toEqual(['g2', 'own']);
    expect(out.duplicates.map(c => c.id)).toEqual(['g1']);
  });

  it('is safe to run again after an interrupted move (same card is not a duplicate to delete)', () => {
    const out = adoptGuestCards([card({ id: 'g1' })], [card({ id: 'g1' })]);
    expect(out.cards).toHaveLength(1);
    expect(out.duplicates).toEqual([]);
  });

  it('merges study days without repeating them', () => {
    const out = adoptGuestActivity({ days: ['2026-12-25'], answers: [] }, { days: ['2026-12-24', '2026-12-25'], answers: [] });
    expect(out.days).toEqual(['2026-12-24', '2026-12-25']);
  });
});

describe('photo sync decisions', () => {
  it('uploads new photos and photos of cards created before v1.2', () => {
    expect(needsPhotoUpload(card({ photoPending: true }))).toBe(true);
    expect(needsPhotoUpload(card({ photoPending: undefined, photoVersion: undefined }))).toBe(true);
    expect(needsPhotoUpload(card({ photoPending: false, photoVersion: 't1' }))).toBe(false);
    expect(needsPhotoUpload(card({ photoUri: '', photoPending: true }))).toBe(false);
  });

  it('downloads a photo the account has and the device does not, or a newer one', () => {
    const remoteOnly = mergeRemote([], [word({ id: 'r1', photoUpdatedAt: 't1' })], newId)[0];
    expect(needsPhotoDownload(remoteOnly, { photoUpdatedAt: 't1' })).toBe(true);
    expect(needsPhotoDownload(card({ photoPending: false, photoVersion: 't1' }), { photoUpdatedAt: 't2' })).toBe(true);
    expect(needsPhotoDownload(card({ photoPending: false, photoVersion: 't1' }), { photoUpdatedAt: 't1' })).toBe(false);
    expect(needsPhotoDownload(card({ photoPending: false, photoVersion: null }), {})).toBe(false);
  });

  it('never replaces a photo on the device that has not been uploaded yet', () => {
    expect(needsPhotoDownload(card({ photoPending: true, photoVersion: 't1' }), { photoUpdatedAt: 't2' })).toBe(false);
  });

  it('re-uploads the photo when the word disappeared from the server', () => {
    const [gone] = mergeRemote([card({ remoteId: 'gone', dirty: false, photoPending: false, photoVersion: 't1' })], [], newId);
    expect(needsPhotoUpload(gone)).toBe(true);
  });
});

describe('deletes made on another device', () => {
  it('removes cards whose word was deleted on the account, even with unsent changes', () => {
    const local = [
      card({ id: 'a', remoteId: 'r1', dirty: false }),
      card({ id: 'b', word: 'Pen', remoteId: 'r2', dirty: true }),
      card({ id: 'c', word: 'Cup', remoteId: 'r3', dirty: false }),
    ];
    const out = mergeRemote(local, [word({ id: 'r3', word: 'Cup' })], newId, new Set(['r1', 'r2']));
    expect(out.map(c => c.id)).toEqual(['c']);
  });

  it('still re-uploads a card that is missing from the server but was never deleted', () => {
    const [kept] = mergeRemote([card({ id: 'a', remoteId: 'lost', dirty: false })], [], newId, new Set(['other']));
    expect(kept).toMatchObject({ id: 'a', remoteId: null, dirty: true });
  });

  it('keeps guest cards that were never linked', () => {
    const out = mergeRemote([card({ id: 'g', remoteId: null })], [], newId, new Set(['r1']));
    expect(out.map(c => c.id)).toEqual(['g']);
  });
});

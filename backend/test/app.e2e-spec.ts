// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

/**
 * Mặc định chạy với kho JSON tạm. Đặt TEST_MONGODB_URI (ví dụ mongodb://localhost:27017) để chạy
 * cùng bộ test với MongoDB thật; mỗi test dùng một database riêng và xóa đi sau khi xong.
 */
const MONGO = process.env.TEST_MONGODB_URI;

describe(`Scanlinguo API (e2e, ${MONGO ? 'MongoDB' : 'JSON file'})`, () => {
  let app: INestApplication;
  let dataDir: string;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    dataDir = mkdtempSync(join(tmpdir(), 'scanlinguo-'));
    process.env.DATA_DIR = dataDir;
    if (MONGO) {
      process.env.MONGODB_URI = MONGO;
      process.env.MONGODB_DB = `scanlinguo_test_${randomUUID().slice(0, 8)}`;
    }
    // Import sau khi đặt biến môi trường để mỗi test có kho dữ liệu riêng
    const { AppModule } = await import('../src/app.module');
    const { configureApp } = await import('../src/main');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });

  afterEach(async () => {
    if (MONGO) {
      const { DataStore } = await import('../src/database/data-store');
      const { MongoDataStore } = await import('../src/database/mongo-data-store');
      const store = app.get(DataStore);
      if (store instanceof MongoDataStore) await store.dropDatabase();
    }
    await app.close();
    rmSync(dataDir, { recursive: true, force: true });
  });

  let emailSeq = 0;
  /** Đăng ký một tài khoản mới, trả về header Authorization dùng cho các request sau. */
  const signUp = async (email = `user${++emailSeq}@example.com`, password = 'matkhau123') => {
    const res = await http().post('/api/auth/register').send({ email, password }).expect(201);
    return { Authorization: `Bearer ${res.body.accessToken}`, user: res.body.user };
  };

  const createCategory = async (auth: { Authorization: string }, body: object = { name: 'Household objects' }) =>
    (await http().post('/api/categories').set(auth).send(body).expect(201)).body;
  const createWord = async (auth: { Authorization: string }, categoryId: string) =>
    (await http().post('/api/vocabulary').set(auth).send({
      word: 'mug', meaning: 'cái cốc, cái ly', example: 'I drink coffee from my mug.', ipa: '/mʌɡ/', categoryId,
    }).expect(201)).body;

  it('TC01 health check', async () => {
    const res = await http().get('/api').expect(200);
    expect(res.body.status).toBe('ok');
  });

  describe('Auth', () => {
    it('registers, logs in and returns the current user without the password hash', async () => {
      const reg = await http().post('/api/auth/register')
        .send({ email: '  Nhi@Example.COM ', password: 'matkhau123', name: 'Nhi' }).expect(201);
      expect(reg.body.accessToken).toEqual(expect.any(String));
      expect(reg.body.user).toMatchObject({ email: 'nhi@example.com', name: 'Nhi' });
      expect(reg.body.user.passwordHash).toBeUndefined();

      const login = await http().post('/api/auth/login').send({ email: 'NHI@example.com', password: 'matkhau123' }).expect(200);
      const me = await http().get('/api/auth/me').set('Authorization', `Bearer ${login.body.accessToken}`).expect(200);
      expect(me.body).toMatchObject({ id: reg.body.user.id, email: 'nhi@example.com' });
      expect(me.body.passwordHash).toBeUndefined();
    });

    it('rejects a duplicate email (409)', async () => {
      await signUp('a@example.com');
      await http().post('/api/auth/register').send({ email: 'A@example.com', password: 'matkhau456' }).expect(409);
    });

    it('rejects invalid email or short password (400)', async () => {
      await http().post('/api/auth/register').send({ email: 'not-an-email', password: 'matkhau123' }).expect(400);
      await http().post('/api/auth/register').send({ email: 'b@example.com', password: '123' }).expect(400);
      await http().post('/api/auth/register').send({ email: 'b@example.com', password: 'matkhau123', role: 'admin' }).expect(400);
    });

    it('rejects a wrong password and an unknown email with the same 401 message', async () => {
      await signUp('c@example.com');
      const wrong = await http().post('/api/auth/login').send({ email: 'c@example.com', password: 'sai-mat-khau' }).expect(401);
      const unknown = await http().post('/api/auth/login').send({ email: 'nobody@example.com', password: 'sai-mat-khau' }).expect(401);
      expect(wrong.body.message).toBe(unknown.body.message);
    });

    it('requires a valid token for categories and vocabulary (401)', async () => {
      await http().get('/api/categories').expect(401);
      await http().get('/api/vocabulary').expect(401);
      await http().get('/api/auth/me').expect(401);
      await http().get('/api/categories').set('Authorization', 'Bearer abc.def.ghi').expect(401);
      await http().post('/api/categories').send({ name: 'A' }).expect(401);
    });

    it('limits login attempts per IP (429)', async () => {
      await signUp('d@example.com');
      for (let i = 0; i < 10; i++) {
        await http().post('/api/auth/login').send({ email: 'd@example.com', password: 'sai-mat-khau' }).expect(401);
      }
      await http().post('/api/auth/login').send({ email: 'd@example.com', password: 'matkhau123' }).expect(429);
    });
  });

  it('TC03/TC04 rejects invalid category payloads', async () => {
    const auth = await signUp();
    await http().post('/api/categories').set(auth).send({ description: 'x' }).expect(400);
    await http().post('/api/categories').set(auth).send({ name: 'A', hack: 1 }).expect(400);
  });

  it('TC06 returns 404 for unknown category', async () => {
    const auth = await signUp();
    await http().get('/api/categories/00000000-0000-4000-8000-000000000000').set(auth).expect(404);
  });

  it('keeps each account\'s data separate', async () => {
    const alice = await signUp('alice@example.com');
    const bob = await signUp('bob@example.com');
    const cat = await createCategory(alice, { name: 'Của Alice' });
    const word = await createWord(alice, cat.id);
    await createCategory(bob, { name: 'Của Bob' });

    expect((await http().get('/api/categories').set(bob).expect(200)).body.map((c: { name: string }) => c.name)).toEqual(['Của Bob']);
    expect((await http().get('/api/vocabulary').set(bob).expect(200)).body).toEqual([]);
    // Bob không xem, sửa, xóa hay thêm từ vào dữ liệu của Alice
    await http().get(`/api/categories/${cat.id}`).set(bob).expect(404);
    await http().get(`/api/vocabulary/${word.id}`).set(bob).expect(404);
    await http().patch(`/api/vocabulary/${word.id}`).set(bob).send({ meaning: 'hack' }).expect(404);
    await http().delete(`/api/vocabulary/${word.id}`).set(bob).expect(404);
    await http().delete(`/api/categories/${cat.id}`).set(bob).expect(404);
    await http().post('/api/vocabulary').set(bob).send({ word: 'x', meaning: 'y', categoryId: cat.id }).expect(404);

    const aliceWords = (await http().get('/api/vocabulary').set(alice).expect(200)).body;
    expect(aliceWords).toHaveLength(1);
    expect(aliceWords[0]).toMatchObject({ meaning: 'cái cốc, cái ly', userId: alice.user.id });
    expect(aliceWords[0]._id).toBeUndefined();
  });

  it('TC08/TC09 rejects invalid vocabulary payloads', async () => {
    const auth = await signUp();
    const cat = await createCategory(auth);
    await http().post('/api/vocabulary').set(auth).send({ word: 'mug', meaning: 'cốc', categoryId: 'abc' }).expect(400);
    await http().post('/api/vocabulary').set(auth).send({ word: 'mug', categoryId: cat.id }).expect(400);
    await http().post('/api/vocabulary').set(auth).send({ word: 'mug', meaning: 'cốc', categoryId: cat.id, reviewStatus: 'xyz' }).expect(400);
    await http().post('/api/vocabulary').set(auth).send({ word: 'mug', meaning: 'cốc', categoryId: cat.id, userId: 'other' }).expect(400);
  });

  it('returns 404 when category of new word does not exist', async () => {
    const auth = await signUp();
    await http().post('/api/vocabulary').set(auth)
      .send({ word: 'mug', meaning: 'cốc', categoryId: '00000000-0000-4000-8000-000000000000' }).expect(404);
  });

  it('filters vocabulary by categoryId', async () => {
    const auth = await signUp();
    const a = await createCategory(auth, { name: 'A' });
    const b = await createCategory(auth, { name: 'B' });
    await createWord(auth, a.id);
    const inB = await createWord(auth, b.id);
    const res = await http().get(`/api/vocabulary?categoryId=${b.id}`).set(auth).expect(200);
    expect(res.body.map((w: { id: string }) => w.id)).toEqual([inB.id]);
  });

  it('records deleted words so other devices can remove them, per account', async () => {
    const alice = await signUp('del-alice@example.com');
    const bob = await signUp('del-bob@example.com');
    const cat = await createCategory(alice);
    const a = await createWord(alice, cat.id);
    const b = await createWord(alice, cat.id);
    expect((await http().get('/api/vocabulary/deleted').set(alice).expect(200)).body).toEqual([]);
    await http().delete(`/api/vocabulary/${a.id}`).set(alice).expect(200);
    const deleted = (await http().get('/api/vocabulary/deleted').set(alice).expect(200)).body;
    expect(deleted).toEqual([{ id: a.id, deletedAt: expect.any(String) }]);
    expect((await http().get(`/api/vocabulary/deleted?since=${deleted[0].deletedAt}`).set(alice).expect(200)).body).toEqual([]);
    expect((await http().get('/api/vocabulary').set(alice).expect(200)).body.map((w: { id: string }) => w.id)).toEqual([b.id]);
    expect((await http().get('/api/vocabulary/deleted').set(bob).expect(200)).body).toEqual([]);
    await http().get('/api/vocabulary/deleted').expect(401);
  });

  it('BUG-01 regression: PATCH vocabulary keeps fields that were not sent', async () => {
    const auth = await signUp();
    const cat = await createCategory(auth);
    const word = await createWord(auth, cat.id);
    const res = await http().patch(`/api/vocabulary/${word.id}`).set(auth).send({ meaning: 'cái cốc' }).expect(200);
    expect(res.body).toMatchObject({
      word: 'mug', meaning: 'cái cốc', example: 'I drink coffee from my mug.', ipa: '/mʌɡ/', categoryId: cat.id,
    });
    expect(res.body.updatedAt).toBeDefined();
  });

  it('BUG-01 regression: PATCH category keeps description', async () => {
    const auth = await signUp();
    const cat = await createCategory(auth, { name: 'T', description: 'mô tả' });
    const res = await http().patch(`/api/categories/${cat.id}`).set(auth).send({ name: 'T2' }).expect(200);
    expect(res.body).toMatchObject({ name: 'T2', description: 'mô tả' });
  });

  it('TC12 refuses to delete a category that still has words (409), then TC13-TC15', async () => {
    const auth = await signUp();
    const cat = await createCategory(auth);
    const word = await createWord(auth, cat.id);
    await http().patch(`/api/vocabulary/${word.id}`).set(auth).send({ reviewStatus: 'remembered' }).expect(200);
    await http().delete(`/api/categories/${cat.id}`).set(auth).expect(409);
    await http().delete(`/api/vocabulary/${word.id}`).set(auth).expect(200);
    await http().get(`/api/vocabulary/${word.id}`).set(auth).expect(404);
    await http().delete(`/api/categories/${cat.id}`).set(auth).expect(200);
  });

  describe('Photos', () => {
    // JPEG 1x1 hợp lệ
    const JPEG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

    it('uploads, lists and downloads a word photo; replacing updates photoUpdatedAt', async () => {
      const auth = await signUp();
      const cat = await createCategory(auth);
      const word = await createWord(auth, cat.id);
      expect(word.photoUpdatedAt).toBeUndefined();

      const up = await http().put(`/api/vocabulary/${word.id}/photo`).set(auth).send({ data: `data:image/jpeg;base64,${JPEG}` }).expect(200);
      expect(up.body).toMatchObject({ wordId: word.id, mime: 'image/jpeg' });
      const listed = (await http().get('/api/vocabulary').set(auth).expect(200)).body[0];
      expect(listed.photoUpdatedAt).toBe(up.body.photoUpdatedAt);
      expect(listed.data).toBeUndefined(); // danh sách từ không kèm dữ liệu ảnh

      const got = await http().get(`/api/vocabulary/${word.id}/photo`).set(auth).expect(200);
      expect(got.body).toMatchObject({ mime: 'image/jpeg', data: JPEG, photoUpdatedAt: up.body.photoUpdatedAt });

      await new Promise(r => setTimeout(r, 5));
      const again = await http().put(`/api/vocabulary/${word.id}/photo`).set(auth).send({ data: JPEG }).expect(200);
      expect(again.body.photoUpdatedAt > up.body.photoUpdatedAt).toBe(true);
    });

    it('accepts a photo of about 400 KB (above the default 100 KB body limit)', async () => {
      const auth = await signUp();
      const word = await createWord(auth, (await createCategory(auth)).id);
      const big = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400 * 1024, 1)]).toString('base64');
      await http().put(`/api/vocabulary/${word.id}/photo`).set(auth).send({ data: big }).expect(200);
    });

    it('rejects non-images, bad base64 and photos over 500 KB', async () => {
      const auth = await signUp();
      const word = await createWord(auth, (await createCategory(auth)).id);
      const put = (data: string) => http().put(`/api/vocabulary/${word.id}/photo`).set(auth).send({ data });
      await put(Buffer.from('<script>alert(1)</script>').toString('base64')).expect(400);
      await put('không phải base64!').expect(400);
      const tooBig = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(501 * 1024)]).toString('base64');
      expect([400, 413]).toContain((await put(tooBig)).status);
      await http().get(`/api/vocabulary/${word.id}/photo`).set(auth).expect(404);
    });

    it('keeps photos private and deletes them with the word', async () => {
      const alice = await signUp('photo-alice@example.com');
      const bob = await signUp('photo-bob@example.com');
      const word = await createWord(alice, (await createCategory(alice)).id);
      await http().put(`/api/vocabulary/${word.id}/photo`).set(alice).send({ data: JPEG }).expect(200);
      await http().get(`/api/vocabulary/${word.id}/photo`).set(bob).expect(404);
      await http().put(`/api/vocabulary/${word.id}/photo`).set(bob).send({ data: JPEG }).expect(404);
      await http().get(`/api/vocabulary/${word.id}/photo`).expect(401);

      await http().delete(`/api/vocabulary/${word.id}`).set(alice).expect(200);
      await http().get(`/api/vocabulary/${word.id}/photo`).set(alice).expect(404);
      if (MONGO) {
        const { DataStore } = await import('../src/database/data-store');
        expect(await app.get(DataStore).count('photos', {})).toBe(0);
      }
    });
  });

  it('accepts event batches and computes metrics', async () => {
    const t = '2026-12-21T07:00:00.000Z';
    await http().post('/api/events').send([
      { deviceId: 'd1', name: 'scan_started', ts: t },
      { deviceId: 'd1', name: 'recognition_success', props: { latencyMs: 400 }, ts: t },
      { deviceId: 'd1', name: 'flashcard_saved', props: { durationMs: 6000 }, ts: t },
      { deviceId: 'd2', name: 'scan_started', ts: t },
      { deviceId: 'd2', name: 'recognition_failed', ts: t },
      { deviceId: 'd2', name: 'app_open', ts: '2026-12-22T07:00:00.000Z' },
    ]).expect(201);
    const m = (await http().get('/api/metrics').expect(200)).body;
    expect(m.activeDevices).toBe(2);
    expect(m.returningDevices).toBe(1);
    expect(m.interaction.scans).toBe(2);
    expect(m.interaction.taskCompletionRate).toBe(0.5);
    expect(m.interaction.recognitionSuccessRate).toBe(0.5);
    expect(m.interaction.medianCreationTimeMs).toBe(6000);
    expect(m.reliability.recognitionFailures).toBe(1);
    expect(m.reliability.medianRecognitionLatencyMs).toBe(400);
  });

  it('rejects unknown event names and empty batches', async () => {
    await http().post('/api/events').send([{ deviceId: 'd1', name: 'steal_data' }]).expect(400);
    await http().post('/api/events').send([]).expect(400);
  });
});

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

describe('Scanlinguo API (e2e)', () => {
  let app: INestApplication;
  let dataDir: string;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    dataDir = mkdtempSync(join(tmpdir(), 'scanlinguo-'));
    process.env.DATA_DIR = dataDir;
    // Import sau khi đặt DATA_DIR để mỗi test có kho dữ liệu riêng
    const { AppModule } = await import('../src/app.module');
    const { configureApp } = await import('../src/main');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    rmSync(dataDir, { recursive: true, force: true });
  });

  const createCategory = async (body: object = { name: 'Household objects', deviceId: 'dev-1' }) =>
    (await http().post('/api/categories').send(body).expect(201)).body;
  const createWord = async (categoryId: string) =>
    (await http().post('/api/vocabulary').send({
      word: 'mug', meaning: 'cái cốc, cái ly', example: 'I drink coffee from my mug.', ipa: '/mʌɡ/', categoryId,
    }).expect(201)).body;

  it('TC01 health check', async () => {
    const res = await http().get('/api').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('TC03/TC04 rejects invalid category payloads', async () => {
    await http().post('/api/categories').send({ description: 'x' }).expect(400);
    await http().post('/api/categories').send({ name: 'A', hack: 1 }).expect(400);
  });

  it('TC06 returns 404 for unknown category', async () => {
    await http().get('/api/categories/00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('filters categories by deviceId', async () => {
    await createCategory({ name: 'A', deviceId: 'dev-1' });
    await createCategory({ name: 'B', deviceId: 'dev-2' });
    const res = await http().get('/api/categories?deviceId=dev-2').expect(200);
    expect(res.body.map((c: { name: string }) => c.name)).toEqual(['B']);
  });

  it('TC08/TC09 rejects invalid vocabulary payloads', async () => {
    const cat = await createCategory();
    await http().post('/api/vocabulary').send({ word: 'mug', meaning: 'cốc', categoryId: 'abc' }).expect(400);
    await http().post('/api/vocabulary').send({ word: 'mug', categoryId: cat.id }).expect(400);
    await http().post('/api/vocabulary').send({ word: 'mug', meaning: 'cốc', categoryId: cat.id, reviewStatus: 'xyz' }).expect(400);
  });

  it('returns 404 when category of new word does not exist', async () => {
    await http().post('/api/vocabulary')
      .send({ word: 'mug', meaning: 'cốc', categoryId: '00000000-0000-4000-8000-000000000000' }).expect(404);
  });

  it('BUG-01 regression: PATCH vocabulary keeps fields that were not sent', async () => {
    const cat = await createCategory();
    const word = await createWord(cat.id);
    const res = await http().patch(`/api/vocabulary/${word.id}`).send({ meaning: 'cái cốc' }).expect(200);
    expect(res.body).toMatchObject({
      word: 'mug', meaning: 'cái cốc', example: 'I drink coffee from my mug.', ipa: '/mʌɡ/', categoryId: cat.id,
    });
    expect(res.body.updatedAt).toBeDefined();
  });

  it('BUG-01 regression: PATCH category keeps description', async () => {
    const cat = await createCategory({ name: 'T', description: 'mô tả' });
    const res = await http().patch(`/api/categories/${cat.id}`).send({ name: 'T2' }).expect(200);
    expect(res.body).toMatchObject({ name: 'T2', description: 'mô tả' });
  });

  it('TC12 refuses to delete a category that still has words (409), then TC13-TC15', async () => {
    const cat = await createCategory();
    const word = await createWord(cat.id);
    await http().patch(`/api/vocabulary/${word.id}`).send({ reviewStatus: 'remembered' }).expect(200);
    await http().delete(`/api/categories/${cat.id}`).expect(409);
    await http().delete(`/api/vocabulary/${word.id}`).expect(200);
    await http().get(`/api/vocabulary/${word.id}`).expect(404);
    await http().delete(`/api/categories/${cat.id}`).expect(200);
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

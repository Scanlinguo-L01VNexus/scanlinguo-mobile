// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { Db, Document, MongoClient, MongoServerError } from 'mongodb';
import { DataStore, DuplicateKeyError, Filter } from './data-store';
import { CollectionName, Collections } from './entities';

/** Bỏ trường _id nội bộ của MongoDB: API chỉ dùng trường id (UUID) như trước. */
const NO_MONGO_ID = { projection: { _id: 0 } } as const;

export class MongoDataStore extends DataStore implements OnModuleDestroy {
  private readonly logger = new Logger('MongoDataStore');

  private constructor(private readonly client: MongoClient, private readonly db: Db) {
    super();
  }

  static async connect(uri: string, dbName: string) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
    await client.connect();
    const db = client.db(dbName);
    await Promise.all([
      db.collection('users').createIndex({ email: 1 }, { unique: true }),
      db.collection('users').createIndex({ id: 1 }, { unique: true }),
      db.collection('categories').createIndex({ id: 1 }, { unique: true }),
      db.collection('categories').createIndex({ userId: 1 }),
      db.collection('vocabulary').createIndex({ id: 1 }, { unique: true }),
      db.collection('vocabulary').createIndex({ userId: 1, categoryId: 1 }),
      db.collection('events').createIndex({ ts: 1 }),
      db.collection('photos').createIndex({ wordId: 1 }, { unique: true }),
      db.collection('photos').createIndex({ userId: 1 }),
      db.collection('deletedWords').createIndex({ userId: 1, deletedAt: 1 }),
    ]);
    const store = new MongoDataStore(client, db);
    store.logger.log(`Đã kết nối MongoDB, database "${dbName}"`);
    return store;
  }

  private col(name: CollectionName) {
    return this.db.collection<Document>(name);
  }

  async find<K extends CollectionName>(col: K, filter: Filter<Collections[K]> = {}) {
    return (await this.col(col).find(filter, NO_MONGO_ID).toArray()) as unknown as Collections[K][];
  }

  async findOne<K extends CollectionName>(col: K, filter: Filter<Collections[K]>) {
    return (await this.col(col).findOne(filter, NO_MONGO_ID)) as unknown as Collections[K] | null;
  }

  async count<K extends CollectionName>(col: K, filter: Filter<Collections[K]> = {}) {
    return this.col(col).countDocuments(filter);
  }

  async insert<K extends CollectionName>(col: K, docs: Collections[K][]) {
    if (!docs.length) return;
    try {
      // insertMany thêm _id vào object truyền vào -> sao chép để không lộ _id ra response
      await this.col(col).insertMany(docs.map(d => ({ ...d })));
    } catch (err) {
      if (err instanceof MongoServerError && err.code === 11000) throw new DuplicateKeyError(err.message);
      throw err;
    }
  }

  async update<K extends CollectionName>(col: K, filter: Filter<Collections[K]>, patch: Partial<Collections[K]>) {
    const doc = await this.col(col).findOneAndUpdate(filter, { $set: patch }, { ...NO_MONGO_ID, returnDocument: 'after' });
    return doc as unknown as Collections[K] | null;
  }

  async delete<K extends CollectionName>(col: K, filter: Filter<Collections[K]>) {
    return (await this.col(col).deleteMany(filter)).deletedCount;
  }

  async trim(col: CollectionName, max: number) {
    const extra = (await this.col(col).estimatedDocumentCount()) - max;
    if (extra <= 0) return;
    // _id (ObjectId) tăng dần theo thời gian chèn -> sắp xếp tăng dần là bản cũ nhất trước
    const oldest = await this.col(col).find({}, { projection: { _id: 1 } }).sort({ _id: 1 }).limit(extra).toArray();
    await this.col(col).deleteMany({ _id: { $in: oldest.map(d => d._id) } });
  }

  /** Dùng trong e2e test để dọn database tạm. */
  async dropDatabase() {
    await this.db.dropDatabase();
  }

  async onModuleDestroy() {
    await this.client.close();
  }
}

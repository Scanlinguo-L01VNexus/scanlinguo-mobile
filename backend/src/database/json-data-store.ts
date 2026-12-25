// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DataStore, DuplicateKeyError, Filter, matches } from './data-store';
import { CollectionName, Collections } from './entities';

type Db = { [K in CollectionName]: Collections[K][] };

/**
 * Lưu toàn bộ dữ liệu trong một file JSON. Chỉ dùng để chạy thử trên máy và cho e2e test:
 * trên Render gói free, ổ đĩa bị xóa mỗi lần server khởi động lại.
 */
export class JsonDataStore extends DataStore {
  private readonly file: string;

  constructor(dataDir = process.env.DATA_DIR || join(process.cwd(), 'data')) {
    super();
    const dir = resolve(dataDir);
    mkdirSync(dir, { recursive: true });
    this.file = join(dir, 'store.json');
    if (!existsSync(this.file)) this.write({ users: [], categories: [], vocabulary: [], events: [], photos: [], deletedWords: [] });
  }

  private read(): Db {
    const data = JSON.parse(readFileSync(this.file, 'utf8')) as Partial<Db>;
    // File cũ (trước v1.2) chưa có users/events/photos
    return {
      users: data.users ?? [], categories: data.categories ?? [], vocabulary: data.vocabulary ?? [],
      events: data.events ?? [], photos: data.photos ?? [], deletedWords: data.deletedWords ?? [],
    };
  }

  private write(data: Db) {
    const temp = this.file + '.tmp';
    writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8');
    renameSync(temp, this.file);
  }

  async find<K extends CollectionName>(col: K, filter?: Filter<Collections[K]>) {
    return (this.read()[col] as Collections[K][]).filter(d => matches(d, filter));
  }

  async findOne<K extends CollectionName>(col: K, filter: Filter<Collections[K]>) {
    return (this.read()[col] as Collections[K][]).find(d => matches(d, filter)) ?? null;
  }

  async count<K extends CollectionName>(col: K, filter?: Filter<Collections[K]>) {
    return (await this.find(col, filter)).length;
  }

  async insert<K extends CollectionName>(col: K, docs: Collections[K][]) {
    const db = this.read();
    const list = db[col] as Collections[K][];
    if (col === 'users') {
      for (const doc of docs as Collections['users'][]) {
        if ((list as Collections['users'][]).some(u => u.email === doc.email)) throw new DuplicateKeyError('email');
      }
    }
    list.push(...docs);
    this.write(db);
  }

  async update<K extends CollectionName>(col: K, filter: Filter<Collections[K]>, patch: Partial<Collections[K]>) {
    const db = this.read();
    const item = (db[col] as Collections[K][]).find(d => matches(d, filter));
    if (!item) return null;
    Object.assign(item, patch);
    this.write(db);
    return item;
  }

  async delete<K extends CollectionName>(col: K, filter: Filter<Collections[K]>) {
    const db = this.read();
    const list = db[col] as Collections[K][];
    const kept = list.filter(d => !matches(d, filter));
    (db as Record<CollectionName, unknown[]>)[col] = kept;
    this.write(db);
    return list.length - kept.length;
  }

  async trim(col: CollectionName, max: number) {
    const db = this.read();
    const list = db[col] as unknown[];
    if (list.length <= max) return;
    list.splice(0, list.length - max);
    this.write(db);
  }
}

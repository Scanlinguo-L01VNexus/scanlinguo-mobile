// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { CollectionName, Collections } from './entities';

/** Bộ lọc so khớp bằng nhau trên từng trường (đủ cho các truy vấn của Scanlinguo). */
export type Filter<T> = Partial<T>;

/**
 * Lớp lưu trữ dùng chung cho mọi service.
 * - MongoDataStore: khi có biến môi trường MONGODB_URI (production trên Render + MongoDB Atlas).
 * - JsonDataStore: khi không có MONGODB_URI (chạy thử trên máy, e2e test) – ghi vào DATA_DIR/store.json.
 */
export abstract class DataStore {
  abstract find<K extends CollectionName>(col: K, filter?: Filter<Collections[K]>): Promise<Collections[K][]>;
  abstract findOne<K extends CollectionName>(col: K, filter: Filter<Collections[K]>): Promise<Collections[K] | null>;
  abstract count<K extends CollectionName>(col: K, filter?: Filter<Collections[K]>): Promise<number>;
  abstract insert<K extends CollectionName>(col: K, docs: Collections[K][]): Promise<void>;
  /** Cập nhật một bản ghi khớp filter; trả về bản ghi sau khi sửa hoặc null nếu không có. */
  abstract update<K extends CollectionName>(
    col: K, filter: Filter<Collections[K]>, patch: Partial<Collections[K]>,
  ): Promise<Collections[K] | null>;
  /** Xóa các bản ghi khớp filter; trả về số bản ghi đã xóa. */
  abstract delete<K extends CollectionName>(col: K, filter: Filter<Collections[K]>): Promise<number>;
  /** Giữ lại tối đa `max` bản ghi mới nhất (xóa bản cũ nhất). */
  abstract trim(col: CollectionName, max: number): Promise<void>;
}

/** Lỗi trùng khóa duy nhất (ví dụ email đã tồn tại). */
export class DuplicateKeyError extends Error {}

export const matches = <T extends object>(doc: T, filter: Filter<T> = {}) =>
  Object.entries(filter).every(([k, v]) => v === undefined || (doc as Record<string, unknown>)[k] === v);

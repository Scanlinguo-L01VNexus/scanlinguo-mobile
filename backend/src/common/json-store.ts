import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

@Injectable()
export class JsonStore {
  private file: string;
  constructor() {
    const dir = resolve(process.env.DATA_DIR || join(process.cwd(), 'data'));
    mkdirSync(dir, { recursive: true });
    this.file = join(dir, 'store.json');
    if (!existsSync(this.file)) this.write({ categories: [], vocabulary: [], events: [] });
  }
  read(): Database {
    const data = JSON.parse(readFileSync(this.file, 'utf8')) as Partial<Database>;
    // File cũ (trước v1.1) chưa có mảng events
    return { categories: data.categories ?? [], vocabulary: data.vocabulary ?? [], events: data.events ?? [] };
  }
  write(data: Database): void {
    const temp = this.file + '.tmp';
    writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8');
    renameSync(temp, this.file);
  }
}
export interface Category { id: string; name: string; description?: string; deviceId?: string; createdAt: string; }
export type ReviewStatus = 'new' | 'remembered' | 'forgotten';
export interface Word {
  id: string; word: string; meaning: string; example?: string; ipa?: string; topic?: string;
  reviewStatus?: ReviewStatus; categoryId: string; createdAt: string; updatedAt?: string;
}
export interface AppEvent { id: string; deviceId: string; name: string; props?: Record<string, string | number | boolean>; ts: string; receivedAt: string; }
export interface Database { categories: Category[]; vocabulary: Word[]; events: AppEvent[]; }

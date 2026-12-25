// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStore } from '../database/data-store';
import { Photo, Word } from '../database/entities';
import { stripUndefined } from '../common/strip-undefined';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';
import { UploadPhotoDto } from './dto/upload-photo.dto';
import { parsePhoto } from './photo-data';

/** Mọi thao tác đều giới hạn trong dữ liệu của chính người dùng (userId lấy từ JWT). */
@Injectable()
export class VocabularyService {
  constructor(private readonly store: DataStore) {}

  private async assertCategory(userId: string, id: string) {
    if (!(await this.store.findOne('categories', { id, userId }))) throw new NotFoundException('Category not found');
  }

  findAll(userId: string, categoryId?: string) {
    return this.store.find('vocabulary', { userId, ...(categoryId ? { categoryId } : {}) });
  }

  async findOne(userId: string, id: string) {
    const item = await this.store.findOne('vocabulary', { id, userId });
    if (!item) throw new NotFoundException('Vocabulary word not found');
    return item;
  }

  async create(userId: string, dto: CreateWordDto) {
    await this.assertCategory(userId, dto.categoryId);
    const item = { id: randomUUID(), userId, ...stripUndefined(dto), createdAt: new Date().toISOString() } as Word;
    await this.store.insert('vocabulary', [item]);
    return item;
  }

  async update(userId: string, id: string, dto: UpdateWordDto) {
    if (dto.categoryId) await this.assertCategory(userId, dto.categoryId);
    const item = await this.store.update('vocabulary', { id, userId }, { ...stripUndefined(dto), updatedAt: new Date().toISOString() });
    if (!item) throw new NotFoundException('Vocabulary word not found');
    return item;
  }

  async remove(userId: string, id: string) {
    if (!(await this.store.delete('vocabulary', { id, userId }))) throw new NotFoundException('Vocabulary word not found');
    await this.store.delete('photos', { wordId: id, userId });
    await this.store.insert('deletedWords', [{ id, userId, deletedAt: new Date().toISOString() }]);
    return { message: 'Vocabulary word deleted' };
  }

  /** Các từ đã xóa (mới nhất trước), để máy khác của cùng tài khoản xóa thẻ tương ứng. */
  async findDeleted(userId: string, since?: string) {
    const items = await this.store.find('deletedWords', { userId });
    return items
      .filter(x => !since || x.deletedAt > since)
      .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
      .map(({ id, deletedAt }) => ({ id, deletedAt }));
  }

  /** Tạo hoặc thay ảnh của từ; ghi photoUpdatedAt vào từ để máy khác biết cần tải ảnh mới. */
  async setPhoto(userId: string, id: string, dto: UploadPhotoDto) {
    await this.findOne(userId, id);
    const parsed = parsePhoto(dto.data);
    const updatedAt = new Date().toISOString();
    const photo: Photo = { wordId: id, userId, ...parsed, updatedAt };
    if (!(await this.store.update('photos', { wordId: id, userId }, photo))) await this.store.insert('photos', [photo]);
    await this.store.update('vocabulary', { id, userId }, { photoUpdatedAt: updatedAt });
    return { wordId: id, mime: parsed.mime, size: parsed.size, photoUpdatedAt: updatedAt };
  }

  async getPhoto(userId: string, id: string) {
    await this.findOne(userId, id);
    const photo = await this.store.findOne('photos', { wordId: id, userId });
    if (!photo) throw new NotFoundException('Photo not found');
    return { wordId: id, mime: photo.mime, size: photo.size, data: photo.data, photoUpdatedAt: photo.updatedAt };
  }
}

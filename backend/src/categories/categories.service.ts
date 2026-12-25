// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStore } from '../database/data-store';
import { Category } from '../database/entities';
import { stripUndefined } from '../common/strip-undefined';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

/** Mọi thao tác đều giới hạn trong dữ liệu của chính người dùng (userId lấy từ JWT). */
@Injectable()
export class CategoriesService {
  constructor(private readonly store: DataStore) {}

  findAll(userId: string) {
    return this.store.find('categories', { userId });
  }

  async findOne(userId: string, id: string) {
    // Category của người khác cũng trả 404 để không lộ việc id đó tồn tại
    const item = await this.store.findOne('categories', { id, userId });
    if (!item) throw new NotFoundException('Category not found');
    return item;
  }

  async create(userId: string, dto: CreateCategoryDto) {
    const item: Category = { id: randomUUID(), userId, ...stripUndefined(dto), createdAt: new Date().toISOString() } as Category;
    await this.store.insert('categories', [item]);
    return item;
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    const item = await this.store.update('categories', { id, userId }, stripUndefined(dto));
    if (!item) throw new NotFoundException('Category not found');
    return item;
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    if (await this.store.count('vocabulary', { categoryId: id, userId })) throw new ConflictException('Category has vocabulary words');
    await this.store.delete('categories', { id, userId });
    return { message: 'Category deleted' };
  }
}

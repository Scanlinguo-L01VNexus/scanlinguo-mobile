// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PublicUser } from '../database/entities';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';
import { UploadPhotoDto } from './dto/upload-photo.dto';
import { VocabularyService } from './vocabulary.service';

@ApiTags('Collection 2 - Vocabulary')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('vocabulary')
export class VocabularyController {
  constructor(private readonly service: VocabularyService) {}
  @Post() @ApiOperation({ summary: 'Thêm từ vựng' }) @ApiBody({ type: CreateWordDto })
  create(@CurrentUser() user: PublicUser, @Body() dto: CreateWordDto) { return this.service.create(user.id, dto); }
  @Get() @ApiOperation({ summary: 'Danh sách từ vựng của tài khoản (lọc theo categoryId nếu có)' })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  findAll(@CurrentUser() user: PublicUser, @Query('categoryId') categoryId?: string) { return this.service.findAll(user.id, categoryId); }
  // Khai báo trước GET :id để "deleted" không bị hiểu là một id
  @Get('deleted') @ApiOperation({ summary: 'Danh sách id từ vựng đã xóa (để đồng bộ việc xóa sang máy khác)' })
  @ApiQuery({ name: 'since', required: false, description: 'Chỉ lấy các từ xóa sau thời điểm ISO này' })
  findDeleted(@CurrentUser() user: PublicUser, @Query('since') since?: string) { return this.service.findDeleted(user.id, since); }
  @Get(':id') @ApiOperation({ summary: 'Chi tiết từ vựng' })
  findOne(@CurrentUser() user: PublicUser, @Param('id') id: string) { return this.service.findOne(user.id, id); }
  @Patch(':id') @ApiOperation({ summary: 'Cập nhật từ vựng' })
  update(@CurrentUser() user: PublicUser, @Param('id') id: string, @Body() dto: UpdateWordDto) { return this.service.update(user.id, id, dto); }
  @Put(':id/photo') @ApiOperation({ summary: 'Tải lên hoặc thay ảnh của từ (base64, tối đa 500 KB)' }) @ApiBody({ type: UploadPhotoDto })
  setPhoto(@CurrentUser() user: PublicUser, @Param('id') id: string, @Body() dto: UploadPhotoDto) { return this.service.setPhoto(user.id, id, dto); }
  @Get(':id/photo') @ApiOperation({ summary: 'Lấy ảnh của từ (base64)' })
  getPhoto(@CurrentUser() user: PublicUser, @Param('id') id: string) { return this.service.getPhoto(user.id, id); }
  @Delete(':id') @ApiOperation({ summary: 'Xóa từ vựng (kèm ảnh)' })
  remove(@CurrentUser() user: PublicUser, @Param('id') id: string) { return this.service.remove(user.id, id); }
}

// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PublicUser } from '../database/entities';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('Collection 1 - Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}
  @Post() @ApiOperation({ summary: 'Tạo nhóm từ vựng' }) @ApiBody({ type: CreateCategoryDto })
  create(@CurrentUser() user: PublicUser, @Body() dto: CreateCategoryDto) { return this.service.create(user.id, dto); }
  @Get() @ApiOperation({ summary: 'Danh sách nhóm từ vựng của tài khoản đang đăng nhập' })
  findAll(@CurrentUser() user: PublicUser) { return this.service.findAll(user.id); }
  @Get(':id') @ApiOperation({ summary: 'Chi tiết nhóm' }) @ApiParam({ name: 'id' })
  findOne(@CurrentUser() user: PublicUser, @Param('id') id: string) { return this.service.findOne(user.id, id); }
  @Patch(':id') @ApiOperation({ summary: 'Cập nhật nhóm' })
  update(@CurrentUser() user: PublicUser, @Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.service.update(user.id, id, dto); }
  @Delete(':id') @ApiOperation({ summary: 'Xóa nhóm (khi chưa có từ vựng)' })
  remove(@CurrentUser() user: PublicUser, @Param('id') id: string) { return this.service.remove(user.id, id); }
}

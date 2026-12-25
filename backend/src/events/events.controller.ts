// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Body, Controller, Get, ParseArrayPipe, Post, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreateEventDto } from './dto/create-event.dto';
import { EventsService } from './events.service';

@ApiTags('Monitoring - Events & Metrics')
@Controller()
export class EventsController {
  constructor(private readonly service: EventsService) {}

  @Post('events')
  @ApiOperation({ summary: 'App gửi lô sự kiện sử dụng (ẩn danh)' })
  @ApiBody({ type: CreateEventDto, isArray: true })
  create(@Body(new ParseArrayPipe({ items: CreateEventDto, whitelist: true, forbidNonWhitelisted: true })) dtos: CreateEventDto[]) {
    return this.service.createMany(dtos);
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Tổng hợp chỉ số: tương tác, độ tin cậy, người dùng quay lại' })
  @ApiQuery({ name: 'since', required: false, description: 'ISO date, ví dụ 2026-12-20' })
  metrics(@Query('since') since?: string) {
    return this.service.metrics(since);
  }
}

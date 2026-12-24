// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Module } from '@nestjs/common';
import { JsonStore } from '../common/json-store';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
@Module({ controllers: [EventsController], providers: [EventsService, JsonStore] })
export class EventsModule {}

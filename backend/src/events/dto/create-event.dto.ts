// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsISO8601, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

/** Các sự kiện app được phép gửi (không chứa dữ liệu cá nhân). */
export const EVENT_NAMES = [
  'app_open', 'onboarding_completed', 'signup_completed', 'login_completed',
  'scan_started', 'camera_permission_denied', 'recognition_success', 'recognition_failed', 'recognition_unsupported',
  'flashcard_saved', 'flashcard_discarded', 'flashcard_deleted',
  'review_started', 'card_flipped', 'review_completed',
  'pronunciation_played', 'sync_failed', 'api_error', 'app_error',
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export class CreateEventDto {
  @ApiProperty({ description: 'Mã thiết bị ẩn danh (UUID do app sinh)' })
  @IsString() @IsNotEmpty() @MaxLength(64) deviceId!: string;
  @ApiProperty({ enum: EVENT_NAMES, example: 'flashcard_saved' })
  @IsIn(EVENT_NAMES as unknown as string[]) name!: EventName;
  @ApiPropertyOptional({ example: { durationMs: 5200, word: 'mug' } })
  @IsOptional() @IsObject() props?: Record<string, string | number | boolean>;
  @ApiPropertyOptional({ example: '2026-12-21T07:00:00.000Z' })
  @IsOptional() @IsISO8601() ts?: string;
}

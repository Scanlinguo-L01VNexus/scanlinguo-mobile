// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PublicUser } from '../database/entities';

/** Lấy người dùng đã xác thực (do JwtAuthGuard gắn vào request). */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): PublicUser => ctx.switchToHttp().getRequest().user,
);

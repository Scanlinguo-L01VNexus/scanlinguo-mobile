// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const normalizeEmail = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

export class RegisterDto {
  @ApiProperty({ example: 'nhi@example.com' })
  @Transform(normalizeEmail) @IsEmail({}, { message: 'Email không hợp lệ' }) @MaxLength(254) email!: string;

  @ApiProperty({ example: 'matkhau123', minLength: 8 })
  @IsString() @MinLength(8, { message: 'Mật khẩu cần ít nhất 8 ký tự' }) @MaxLength(72) password!: string;

  @ApiPropertyOptional({ example: 'Thảo Nhi' })
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(60) name?: string;
}

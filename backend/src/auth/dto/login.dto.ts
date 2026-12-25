// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { normalizeEmail } from './register.dto';

export class LoginDto {
  @ApiProperty({ example: 'nhi@example.com' })
  @Transform(normalizeEmail) @IsEmail({}, { message: 'Email không hợp lệ' }) @MaxLength(254) email!: string;

  @ApiProperty({ example: 'matkhau123' })
  @IsString() @IsNotEmpty() @MaxLength(72) password!: string;
}

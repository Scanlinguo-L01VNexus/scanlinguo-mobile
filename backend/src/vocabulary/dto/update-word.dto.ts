import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
export class UpdateWordDto {
  @ApiPropertyOptional({ example: 'table' }) @IsOptional() @IsString() @IsNotEmpty() @MaxLength(100) word?: string;
  @ApiPropertyOptional({ example: 'cái bàn' }) @IsOptional() @IsString() @IsNotEmpty() @MaxLength(300) meaning?: string;
  @ApiPropertyOptional({ example: 'This is a table.' }) @IsOptional() @IsString() @MaxLength(500) example?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() categoryId?: string;
  @ApiPropertyOptional({ example: '/mʌɡ/' }) @IsOptional() @IsString() @MaxLength(60) ipa?: string;
  @ApiPropertyOptional({ example: 'household' }) @IsOptional() @IsString() @MaxLength(40) topic?: string;
  @ApiPropertyOptional({ enum: ['new', 'remembered', 'forgotten'] }) @IsOptional() @IsIn(['new', 'remembered', 'forgotten']) reviewStatus?: 'new' | 'remembered' | 'forgotten';
}

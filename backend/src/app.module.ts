import { Module, Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { DatabaseModule } from './database/database.module';
import { VocabularyModule } from './vocabulary/vocabulary.module';
import { EventsModule } from './events/events.module';

@ApiTags('Health')
@Controller()
class HealthController {
  @Get()
  @ApiOperation({ summary: 'Kiểm tra backend đang chạy' })
  status() {
    return {
      status: 'ok', name: 'Scanlinguo API', version: process.env.npm_package_version ?? '1.2.0', swagger: '/docs',
      storage: process.env.MONGODB_URI ? 'mongodb' : 'json-file',
    };
  }
}
@Module({
  imports: [
    DatabaseModule,
    // Chỉ áp dụng ở các route gắn ThrottlerGuard (đăng ký/đăng nhập)
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
    AuthModule, CategoriesModule, VocabularyModule, EventsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

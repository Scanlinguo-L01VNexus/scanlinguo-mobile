import { Module, Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoriesModule } from './categories/categories.module';
import { VocabularyModule } from './vocabulary/vocabulary.module';
import { EventsModule } from './events/events.module';

@ApiTags('Health')
@Controller()
class HealthController {
  @Get()
  @ApiOperation({ summary: 'Kiểm tra backend đang chạy' })
  status() { return { status: 'ok', name: 'Scanlinguo API', version: process.env.npm_package_version ?? '1.1.0', swagger: '/docs' }; }
}
@Module({ imports: [CategoriesModule, VocabularyModule, EventsModule], controllers: [HealthController] })
export class AppModule {}

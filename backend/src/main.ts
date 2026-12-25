import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

/** Cấu hình dùng chung cho server thật và cho e2e test. */
export function configureApp(app: INestApplication) {
  // Ảnh flashcard gửi dạng base64 (tối đa 500 KB ảnh ≈ 670 KB JSON), lớn hơn giới hạn mặc định 100 KB
  (app as NestExpressApplication).useBodyParser('json', { limit: '1mb' });
  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  return app;
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Render đặt app sau proxy: tin header X-Forwarded-For để giới hạn đăng nhập theo IP thật của người dùng
  app.set('trust proxy', 1);
  configureApp(app);
  const config = new DocumentBuilder()
    .setTitle('Scanlinguo API')
    .setDescription(
      'Auth (JWT), Categories, Vocabulary và Monitoring (events/metrics) cho ứng dụng Scanlinguo.\n\n' +
      'Cách thử: gọi POST /api/auth/register (hoặc /login), sao chép accessToken, bấm nút Authorize rồi dán token vào. ' +
      'Categories và Vocabulary chỉ trả dữ liệu của tài khoản đang đăng nhập.',
    )
    .setVersion('1.2.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { swaggerOptions: { persistAuthorization: true } });
  await app.listen(process.env.PORT || 3000, '0.0.0.0');
  console.log(`Swagger: http://localhost:${process.env.PORT || 3000}/docs`);
}
if (require.main === module) bootstrap();

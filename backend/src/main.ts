import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import { AppModule } from './app.module';

/** Cấu hình dùng chung cho server thật và cho e2e test. */
export function configureApp(app: INestApplication) {
  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  return app;
}

async function bootstrap() {
  const app = configureApp(await NestFactory.create(AppModule));
  const config = new DocumentBuilder()
    .setTitle('Scanlinguo API')
    .setDescription('Categories, Vocabulary và Monitoring (events/metrics) cho ứng dụng Scanlinguo. Test trực tiếp bằng Try it out.')
    .setVersion('1.1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { swaggerOptions: { persistAuthorization: true } });
  await app.listen(process.env.PORT || 3000, '0.0.0.0');
  console.log(`Swagger: http://localhost:${process.env.PORT || 3000}/docs`);
}
if (require.main === module) bootstrap();

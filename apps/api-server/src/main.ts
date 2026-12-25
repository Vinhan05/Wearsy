import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  // Tin tưởng 1 lớp reverse proxy (Render) để rate-limit theo đúng IP thật của client
  app.set('trust proxy', 1);
  const configService = app.get(ConfigService);

  // Body Parser Limit: Tăng giới hạn 50MB để hỗ trợ tải ảnh Base64 cho AI tách nền & tân trang
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  // ── Security Headers (Helmet + HSTS) ──────────────────────────────────────
  // HSTS: Buộc browser dùng HTTPS trong 1 năm khi deploy production
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  app.use(
    helmet({
      hsts: isProduction
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
      contentSecurityPolicy: isProduction ? undefined : false,
    }),
  );

  // CORS Security: Giới hạn domain truy cập
  const allowedOrigins = configService
    .get<string>('ALLOWED_ORIGINS')
    ?.split(',') || ['http://localhost:3000', 'http://localhost:8080'];
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const prefix = configService.get<string>('API_PREFIX') || 'v1';
  app.setGlobalPrefix(prefix);

  // Validation Pipe Toàn Cục
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: false,
    }),
  );

  // Tự Động Sinh Tài Liệu Swagger API
  const swaggerConfig = new DocumentBuilder()
    .setTitle('WEARSY Mobile App Backend API')
    .setDescription(
      'RESTful API Specifications for WEARSY Smart Wardrobe & AI Engine',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document);

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(
    `🚀 WEARSY Backend is running on: http://localhost:${port}/${prefix}`,
  );
  console.log(
    `📚 Swagger Docs available at: http://localhost:${port}/${prefix}/docs`,
  );
}
bootstrap();

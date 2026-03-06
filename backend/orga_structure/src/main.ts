import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ───────────────────────────────────────────────────────────────
  // CORS configuration – this should fix your current error
  // ───────────────────────────────────────────────────────────────
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',     // ← your current frontend port
      // You can add more later (e.g. production domain)
    ],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,              // if you plan to use cookies/auth later
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Global validation pipe (good as is)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,              // auto-convert query/body params to correct types
      forbidNonWhitelisted: true,   // reject unknown fields
    }),
  );

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Perago Org Structure API')
    .setDescription('Employee Hierarchy API')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Start server
  const PORT = 3000;
  await app.listen(PORT);
  console.log(`Application is running on: http://localhost:${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api`);
}

bootstrap();
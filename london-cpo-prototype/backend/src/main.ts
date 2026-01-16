import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as compression from 'compression';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security
  app.use(helmet());
  app.use(compression());

  // CORS
  app.enableCors({
    origin: [
      'http://localhost:3001', // Admin portal
      'http://localhost:8081', // Mobile dev
      'http://localhost:19006', // Expo dev
    ],
    credentials: true,
  });

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API prefix
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🛡️  LONDON KNOWLEDGE CPO - Backend API                 ║
║   by Tier 1 Protection                                    ║
║                                                           ║
║   🚀 Server running on http://localhost:${port}             ║
║   📚 API Documentation: http://localhost:${port}/api/v1     ║
║                                                           ║
║   "Your First Line of Defense in a Changing World"       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();

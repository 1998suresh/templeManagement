import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { MediaModule } from './media.module';
async function bootstrap() {
  const app = await NestFactory.create(MediaModule);
  app.use(helmet());
  app.enableShutdownHooks();
  app.setGlobalPrefix('media/v1');
  await app.listen(Number(process.env.MEDIA_PORT ?? 3100), '0.0.0.0');
}
void bootstrap();

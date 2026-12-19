import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { MediaClient } from './media.client';
import { PrismaModule } from '../prisma/prisma.module';
@Module({ imports: [PrismaModule], controllers: [MediaController], providers: [MediaClient] })
export class MediaModule {}

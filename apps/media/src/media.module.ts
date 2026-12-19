import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MediaController } from './assets/media.controller';
import { MediaService } from './assets/media.service';
import { S3StorageService } from './storage/s3-storage.service';
import { ScannerService } from './scanner/scanner.service';
@Module({ imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] })], controllers: [MediaController], providers: [MediaService, S3StorageService, ScannerService] })
export class MediaModule {}

import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { S3StorageService } from '../storage/s3-storage.service';
import { ScannerService } from '../scanner/scanner.service';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);
@Injectable()
export class MediaService {
  constructor(private readonly storage: S3StorageService, private readonly scanner: ScannerService) {}
  async createUploadGrant(input: { tenantId: string; ownerUserId: string; assetId: string; filename: string; contentType: string; sizeBytes: number; purpose: string }) {
    if (!input.tenantId || !input.ownerUserId || !input.assetId) throw new BadRequestException('Missing ownership context');
    if (!ALLOWED.has(input.contentType) || input.sizeBytes < 1 || input.sizeBytes > MAX_BYTES) throw new BadRequestException('Unsupported file or size');
    const objectKey = `quarantine/${input.tenantId}/${input.ownerUserId}/${input.assetId}/${randomUUID()}`;
    const grant = await this.storage.presignPut(objectKey, input.contentType);
    return { assetId: input.assetId, objectKey, uploadUrl: grant.url, uploadFields: grant.fields, expiresInSeconds: 180 };
  }
  async createDownloadGrant(input: { tenantId: string; ownerUserId: string; objectKey: string }) {
    const expected = `approved/${input.tenantId}/${input.ownerUserId}/`;
    if (!input.objectKey.startsWith(expected)) throw new BadRequestException('Object ownership mismatch');
    return { downloadUrl: await this.storage.presignGet(input.objectKey), expiresInSeconds: 60 };
  }
  async finalize(input: { tenantId: string; ownerUserId: string; assetId: string; objectKey: string }) {
    const expected = `quarantine/${input.tenantId}/${input.ownerUserId}/${input.assetId}/`;
    if (!input.objectKey.startsWith(expected)) throw new BadRequestException('Object ownership mismatch');
    const object = await this.storage.getObject(input.objectKey);
    if (!object.body || object.size > MAX_BYTES) throw new BadRequestException('Invalid object size');
    const safe = await this.scanner.sanitizeImage(object.body);
    const approvedKey = `approved/${input.tenantId}/${input.ownerUserId}/${input.assetId}.webp`;
    await this.storage.putObject(approvedKey, safe, 'image/webp');
    await this.storage.deleteObject(input.objectKey);
    return { assetId: input.assetId, objectKey: approvedKey, contentType: 'image/webp', sizeBytes: safe.length, status: 'READY' };
  }
}

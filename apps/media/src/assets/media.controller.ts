import { Body, Controller, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import { MediaService } from './media.service';
@Controller('assets')
export class MediaController {
  constructor(private readonly media: MediaService) {}
  private verifyInternal(secret?: string) {
    const expected = process.env.MEDIA_INTERNAL_SECRET ?? '';
    const supplied = Buffer.from(secret ?? '');
    const configured = Buffer.from(expected);
    if (!expected || supplied.length !== configured.length || !timingSafeEqual(supplied, configured)) throw new UnauthorizedException();
  }
  @Post('grants') async grant(@Headers('x-internal-secret') secret: string, @Body() body: { tenantId: string; ownerUserId: string; assetId: string; filename: string; contentType: string; sizeBytes: number; purpose: string }) {
    this.verifyInternal(secret);
    return this.media.createUploadGrant(body);
  }
  @Post('download-grants') async download(@Headers('x-internal-secret') secret: string, @Body() body: { tenantId: string; ownerUserId: string; objectKey: string }) {
    this.verifyInternal(secret);
    return this.media.createDownloadGrant(body);
  }
  @Post('finalize') async finalize(@Headers('x-internal-secret') secret: string, @Body() body: { tenantId: string; ownerUserId: string; assetId: string; objectKey: string }) {
    this.verifyInternal(secret);
    return this.media.finalize(body);
  }
}

import { BadRequestException, Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthPrincipal } from '../auth/jwt.strategy';
import { MediaClient } from './media.client';
import { withTenant } from '../prisma/tenant-transaction';
type AuthReq = Request & { user: AuthPrincipal };
@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly db: PrismaService, private readonly media: MediaClient) {}
  @Post('upload-grants') async createGrant(@Req() req: AuthReq, @Body() body: { filename: string; contentType: string; sizeBytes: number; purpose: string }) {
    if (!['profile', 'family-photo', 'family-document', 'event-image'].includes(body.purpose)) throw new BadRequestException('Unsupported media purpose');
    if (!body.filename || !body.contentType || !Number.isSafeInteger(body.sizeBytes) || body.sizeBytes < 1 || body.sizeBytes > 10 * 1024 * 1024) throw new BadRequestException('Invalid upload metadata');
    const assetId = randomUUID();
    const grant = await this.media.post<{ objectKey: string; uploadUrl: string; uploadFields: Record<string,string>; expiresInSeconds: number }>('assets/grants', { tenantId: req.user.tenantId, ownerUserId: req.user.sub, assetId, filename: body.filename, contentType: body.contentType, sizeBytes: body.sizeBytes, purpose: body.purpose });
    await withTenant(this.db, req.user.tenantId, tx => tx.mediaAsset.create({ data: { id: assetId, tenantId: req.user.tenantId, ownerUserId: req.user.sub, purpose: body.purpose, storageServer: 'server-a', bucket: process.env.S3_BUCKET ?? 'temple-private', objectKey: grant.objectKey, contentType: body.contentType, sizeBytes: BigInt(body.sizeBytes), status: 'PENDING' } }).then(() => undefined));
    return { assetId, uploadUrl: grant.uploadUrl, uploadFields: grant.uploadFields, expiresInSeconds: grant.expiresInSeconds };
  }

  @Post(':assetId/download-grant') async downloadGrant(@Req() req: AuthReq, @Param('assetId') assetId: string) {
    const asset = await withTenant(this.db, req.user.tenantId, tx => tx.mediaAsset.findFirst({ where: { id: assetId, tenantId: req.user.tenantId, ownerUserId: req.user.sub, status: 'READY' } }));
    if (!asset) throw new BadRequestException('Asset not found');
    // Add purpose-specific RBAC checks here (e.g. family document visibility); ownership alone is not enough for shared assets.
    const grant = await this.media.post<{ downloadUrl: string; expiresInSeconds: number }>('assets/download-grants', { tenantId: req.user.tenantId, ownerUserId: asset.ownerUserId, objectKey: asset.objectKey });
    return grant;
  }
  @Post(':assetId/finalize') async finalize(@Req() req: AuthReq, @Param('assetId') assetId: string) {
    const asset = await withTenant(this.db, req.user.tenantId, tx => tx.mediaAsset.findFirst({ where: { id: assetId, tenantId: req.user.tenantId, ownerUserId: req.user.sub, status: 'PENDING' } }));
    if (!asset) throw new BadRequestException('Asset not found or not owned by user');
    const result = await this.media.post<{ objectKey: string; contentType: string; sizeBytes: number; status: string }>('assets/finalize', { tenantId: req.user.tenantId, ownerUserId: req.user.sub, assetId, objectKey: asset.objectKey });
    await withTenant(this.db, req.user.tenantId, tx => tx.mediaAsset.update({ where: { id: assetId }, data: { objectKey: result.objectKey, contentType: result.contentType, sizeBytes: BigInt(result.sizeBytes), status: result.status } }).then(() => undefined));
    return { assetId, status: result.status };
  }
}

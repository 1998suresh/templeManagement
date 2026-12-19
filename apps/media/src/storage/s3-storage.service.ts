import { Injectable, OnModuleInit } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Readable } from 'node:stream';
@Injectable()
export class S3StorageService implements OnModuleInit {
  private readonly bucket = process.env.S3_BUCKET ?? 'temple-private';
  private readonly client = new S3Client({ region: process.env.S3_REGION ?? 'us-east-1', endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true', credentials: { accessKeyId: process.env.S3_ACCESS_KEY ?? '', secretAccessKey: process.env.S3_SECRET_KEY ?? '' } });
  async onModuleInit() {
    try { await this.client.send(new HeadBucketCommand({ Bucket: this.bucket })); }
    catch { await this.client.send(new CreateBucketCommand({ Bucket: this.bucket })); }
  }
  presignGet(key: string) { return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: key }), { expiresIn: 60 }); }
  presignPut(key: string, contentType: string) { return createPresignedPost(this.client, { Bucket: this.bucket, Key: key, Expires: 180, Fields: { 'Content-Type': contentType }, Conditions: [['content-length-range', 1, 10 * 1024 * 1024], ['eq', '$Content-Type', contentType]] }); }
  async getObject(key: string): Promise<{ body: Buffer; size: number }> {
    const [head, result] = await Promise.all([this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key })), this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }))]);
    if (!result.Body) throw new Error('Object body missing');
    const chunks: Buffer[] = [];
    for await (const chunk of result.Body as Readable) chunks.push(Buffer.from(chunk));
    return { body: Buffer.concat(chunks), size: Number(head.ContentLength ?? 0) };
  }
  async putObject(key: string, body: Buffer, contentType: string) { await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType })); }
  async deleteObject(key: string) { await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key })); }
}

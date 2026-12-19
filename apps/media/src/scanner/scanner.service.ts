import { Injectable, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import { createConnection } from 'node:net';

@Injectable()
export class ScannerService {
  private async scanWithClamAv(input: Buffer): Promise<void> {
    const host = process.env.CLAMAV_HOST;
    if (!host) throw new ServiceUnavailableException('Malware scanner is required; upload is blocked');
    const port = Number(process.env.CLAMAV_PORT ?? 3310);
    await new Promise<void>((resolve, reject) => {
      const socket = createConnection({ host, port });
      const chunks: Buffer[] = [];
      let settled = false;
      const finish = (error?: Error) => { if (settled) return; settled = true; socket.destroy(); error ? reject(error) : resolve(); };
      socket.setTimeout(15_000, () => finish(new Error('ClamAV scan timed out')));
      socket.on('error', finish);
      socket.on('data', data => {
        chunks.push(Buffer.from(data));
        const response = Buffer.concat(chunks).toString('utf8');
        if (response.includes('OK')) finish();
        else if (response.includes('FOUND')) finish(new BadRequestException('Malware detected'));
        else if (response.includes('ERROR')) finish(new Error('ClamAV scanner error'));
      });
      socket.on('connect', () => {
        socket.write(Buffer.from('zINSTREAM\0'));
        const chunkSize = 64 * 1024;
        for (let offset = 0; offset < input.length; offset += chunkSize) {
          const chunk = input.subarray(offset, Math.min(offset + chunkSize, input.length));
          const length = Buffer.alloc(4); length.writeUInt32BE(chunk.length, 0);
          socket.write(length); socket.write(chunk);
        }
        socket.write(Buffer.alloc(4));
      });
    }).catch(error => {
      if (error instanceof BadRequestException) throw error;
      throw new ServiceUnavailableException('Malware scan unavailable; upload blocked');
    });
  }

  async sanitizeImage(input: Buffer): Promise<Buffer> {
    await this.scanWithClamAv(input); // Fail closed when scanner is unavailable.
    const detected = await fileTypeFromBuffer(input);
    if (!detected || !['image/jpeg', 'image/png', 'image/webp'].includes(detected.mime)) throw new BadRequestException('File signature is not an allowed image');
    try {
      // Decode/re-encode strips EXIF and ancillary metadata; cap pixels to mitigate decompression bombs.
      return await sharp(input, { failOn: 'error', limitInputPixels: 40_000_000 }).rotate().resize({ width: 4096, height: 4096, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    } catch { throw new BadRequestException('Image could not be safely decoded'); }
  }
}

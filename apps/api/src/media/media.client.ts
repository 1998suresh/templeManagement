import { Injectable, ServiceUnavailableException } from '@nestjs/common';
@Injectable()
export class MediaClient {
  async post<T>(path: string, body: unknown): Promise<T> {
    const base = process.env.MEDIA_BASE_URL;
    const secret = process.env.MEDIA_INTERNAL_SECRET;
    if (!base || !secret) throw new ServiceUnavailableException('Media service is not configured');
    const response = await fetch(`${base}/media/v1/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-secret': secret }, body: JSON.stringify(body), signal: AbortSignal.timeout(8_000) });
    if (!response.ok) throw new ServiceUnavailableException(`Media service returned ${response.status}`);
    return response.json() as Promise<T>;
  }
}

import { useState } from 'react';
import { api } from '../api/client';

export function MediaUpload() {
  const [status, setStatus] = useState('');
  async function upload(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setStatus('Choose a JPG, PNG or WebP image up to 10 MB.'); return;
    }
    try {
      setStatus('Requesting secure upload grant…');
      const { data: grant } = await api.post('/media/upload-grants', { filename: file.name, contentType: file.type, sizeBytes: file.size, purpose: 'profile' });
      setStatus('Uploading to private media storage…');
      const form = new FormData();
      Object.entries(grant.uploadFields as Record<string, string>).forEach(([key, value]) => form.append(key, value));
      form.append('file', file);
      const response = await fetch(grant.uploadUrl, { method: 'POST', body: form });
      if (!response.ok) throw new Error(`Storage upload failed (${response.status})`);
      setStatus('Validating and sanitizing image…');
      await api.post(`/media/${grant.assetId}/finalize`);
      setStatus('Image uploaded and approved.');
    } catch (e) { setStatus(e instanceof Error ? e.message : 'Upload failed'); }
  }
  return <section className="panel"><h2>Profile media</h2><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void upload(e.target.files?.[0])}/><p role="status">{status}</p></section>;
}

import { apiRequest } from '@/lib/api-client';

export interface UploadedAsset {
  url: string;
  mimeType: string;
  size: number;
  kind: 'audio' | 'image' | 'video';
  provider?: 'local' | 'cloudinary';
  publicId?: string;
  resourceType?: string;
}

export const uploadsApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiRequest<UploadedAsset>('/uploads', {
      method: 'POST',
      body: form,
      auth: true,
    });
  },
};

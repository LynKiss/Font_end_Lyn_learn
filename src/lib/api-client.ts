import { tokenStorage } from './token-storage';

/**
 * Lớp gọi HTTP nền tảng dùng chung cho toàn bộ feature.
 * Mỗi feature tự định nghĩa các hàm API riêng trong features/<name>/api.ts.
 */
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details?: unknown,
    public traceId?: string,
  ) {
    super(message);
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean; // tự gắn Bearer access token
}

export async function apiRequest<T>(
  path: string,
  { auth = false, headers, ...options }: RequestOptions = {},
): Promise<T> {
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  const finalHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((headers as Record<string, string>) ?? {}),
  };

  if (auth) {
    const token = tokenStorage.getAccess();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: finalHeaders,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    // Format mới: { error: { code, message, details, traceId } }; fallback định dạng cũ.
    const err = (data?.error ?? data) as
      | { code?: string; message?: string | string[]; details?: unknown; traceId?: string }
      | null;
    const raw = err?.message ?? 'Đã có lỗi xảy ra';
    throw new ApiError(
      res.status,
      Array.isArray(raw) ? raw[0] : raw,
      err?.code,
      err?.details,
      err?.traceId,
    );
  }
  return data as T;
}

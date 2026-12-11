import { api, unwrap } from '@/api/client';
import type { ApiResponse, ChangePasswordDto, UpdateMeDto, User } from '@/api/types';

/** `['users', 'me']` — /users/me keshi ('users' bilan boshlanadi, shuning uchun users mutatsiyalari ham tozalaydi). */
export const ACCOUNT_ME_KEY = ['users', 'me'] as const;

export interface ChangePasswordResult {
  message: string;
  revokedCount: number;
}

/** /users/me/* endpointlari. */
export const accountApi = {
  me: () => api.get<ApiResponse<User>>('/users/me').then(unwrap),

  /** `phoneNumber: null` — raqamni o'chirish. */
  updateMe: (dto: UpdateMeDto) => api.patch<ApiResponse<User>>('/users/me', dto).then(unwrap),

  /** Avatar yuklash (multipart; `Content-Type` + boundary'ni brauzer o'zi qo'yadi). */
  uploadAvatar: (file: File, onProgress?: (percent: number) => void) => {
    const form = new FormData();
    form.append('avatar', file);
    return api
      .post<ApiResponse<User>>('/users/me/avatar', form, {
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      })
      .then(unwrap);
  },

  removeAvatar: () => api.delete<ApiResponse<User>>('/users/me/avatar').then(unwrap),

  changePassword: (dto: ChangePasswordDto) =>
    api.patch<ApiResponse<ChangePasswordResult>>('/users/me/password', dto).then(unwrap),
};

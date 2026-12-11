import { api, unwrap } from '@/api/client';
import type { ApiResponse, Me, Session, SignInDto, SignUpDto } from '@/api/types';

/** `['auth', 'me']` — joriy foydalanuvchi keshi. */
export const AUTH_ME_KEY = ['auth', 'me'] as const;
export const AUTH_SESSIONS_KEY = ['auth', 'sessions'] as const;

/** /auth/* endpointlari. */
export const authApi = {
  me: () => api.get<ApiResponse<Me>>('/auth/me').then(unwrap),
  signin: (dto: SignInDto) => api.post<ApiResponse<unknown>>('/auth/signin', dto).then(unwrap),
  signup: (dto: SignUpDto) => api.post<ApiResponse<unknown>>('/auth/signup', dto).then(unwrap),
  signout: () => api.post<ApiResponse<unknown>>('/auth/signout').then(unwrap),
  signoutAll: () =>
    api
      .post<ApiResponse<{ message: string; revokedCount: number }>>('/auth/signout-all')
      .then(unwrap),
  sessions: () => api.get<ApiResponse<Session[]>>('/auth/sessions').then(unwrap),
  revokeSession: (id: string) =>
    api.delete<ApiResponse<unknown>>(`/auth/sessions/${id}`).then(unwrap),
};

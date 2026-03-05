// src/api/auth.ts
import api from './index';
import { withApiPrefix } from './path';
import type { LoginResponse, RegisterResponse, ApiResponse, UserProfile } from '@/api/types/api';

// 统一处理带 success/code/message 包装的响应
function unwrapResponse<T>(resp: ApiResponse<T>): T {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败');
  }
  return resp.data;
}

// 用户注册，支持可选头像上传
export const register = async (userData: {
  email: string;
  username: string;
  password: string;
  avatarFile?: File | null;
}): Promise<RegisterResponse> => {
  const { email, username, password, avatarFile } = userData;

  let body: any = { email, username, password };
  let config: any | undefined;

  if (avatarFile) {
    const form = new FormData();
    form.append('email', email);
    form.append('username', username);
    form.append('password', password);
    form.append('avatar', avatarFile);
    body = form;
    config = { headers: { 'Content-Type': 'multipart/form-data' } };
  }

  const { data } = await api.post<ApiResponse<RegisterResponse>>(withApiPrefix('/auth/register'), body, config);
  return unwrapResponse(data);
};

// 用户登录
export const login = async (credentials: {
  email: string;
  password: string;
}): Promise<LoginResponse> => {
  const { data } = await api.post<ApiResponse<LoginResponse>>(withApiPrefix('/auth/login'), credentials);
  return unwrapResponse(data);
};

// 用户登出
export const logout = async (): Promise<void> => {
  try {
    const { data } = await api.post<ApiResponse<null>>(withApiPrefix('/auth/logout'));
    if (!data.success) {
      console.warn('Logout failed on server:', data.message);
    }
  } catch (e) {
    console.warn('Logout request error:', e);
  } finally {
    localStorage.removeItem('token');
  }
};

// 重置密码
export const resetPassword = async (email: string): Promise<void> => {
  await api.post(withApiPrefix('/auth/reset-password'), { email });
};

// 获取当前用户个人资料
export const getProfile = async (): Promise<UserProfile> => {
  const { data } = await api.get<ApiResponse<UserProfile>>(withApiPrefix('/auth/profile'));
  return unwrapResponse(data);
};

// 更新个人资料（用户名/邮箱/密码/头像）
export const updateProfile = async (payload: {
  username?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
  avatarFile?: File | null;
}): Promise<UserProfile> => {
  const { username, email, currentPassword, newPassword, avatarFile } = payload;

  let body: any = {
    username,
    email,
    currentPassword,
    newPassword,
  };
  let config: any | undefined;

  if (avatarFile) {
    const form = new FormData();
    if (username) form.append('username', username);
    if (email) form.append('email', email);
    if (currentPassword) form.append('currentPassword', currentPassword);
    if (newPassword) form.append('newPassword', newPassword);
    form.append('avatar', avatarFile);
    body = form;
    config = { headers: { 'Content-Type': 'multipart/form-data' } };
  }

  const { data } = await api.put<ApiResponse<UserProfile>>(withApiPrefix('/auth/profile'), body, config);
  return unwrapResponse(data);
};

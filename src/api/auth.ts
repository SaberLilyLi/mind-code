// src/api/auth.ts
import api from './index';
import type { LoginResponse, RegisterResponse } from '@/api/types/api';

// 用户注册
export const register = async (userData: {
  email: string;
  username: string;
  password: string;
}): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>('/auth/register', userData);
  return response.data;
};

// 用户登录
export const login = async (credentials: {
  email: string;
  password: string;
}): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', credentials);
  return response.data;
};

// 用户登出
export const logout = async (): Promise<void> => {
  await api.post('/auth/logout');
  localStorage.removeItem('token');
};

// 重置密码
export const resetPassword = async (email: string): Promise<void> => {
  await api.post('/auth/reset-password', { email });
};

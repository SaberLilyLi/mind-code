import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { getAccessToken } from '@/utils/auth';

const API_BASE_URL = 'http://localhost:5000/api';

// 创建 Axios 实例
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加认证令牌
import type { InternalAxiosRequestConfig } from 'axios';

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token) {
      if (!config.headers) config.headers = { ...axios.defaults.headers.common };
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // 未认证：仅打日志，暂不自动清除 token，避免刚登录成功就被清掉
      console.warn('API 401. URL:', error.config?.url);
      // 如需在 token 过期时登出，可以在这里结合后端错误码做更精细的处理
    }
    return Promise.reject(error);
  }
);

export default api;

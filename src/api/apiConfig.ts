import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://example.com/api',
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 在发送请求之前添加 token
    const token = localStorage.getItem('token');
    console.log('Token in request interceptor:', token); // 添加日志
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // 处理请求错误
    return Promise.reject(error);
  }
);

export default apiClient;

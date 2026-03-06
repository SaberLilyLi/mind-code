// src/utils/auth.ts

// 保存认证令牌
export const saveAccessToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// 获取认证令牌
export const getAccessToken = (): string | null => {
  const token = localStorage.getItem('token');
  return token;
};

// 检查是否已登录
export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

// 获取当前用户信息（从 JWT 解析，兼容角色字段）
export const getCurrentUser = ():
  | { id: string; email: string; username: string; role?: 'admin' | 'user' | 'viewer' }
  | null => {
  const token = getAccessToken();
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length < 2 || typeof parts[1] !== 'string') return null;
    const payload = JSON.parse(atob(parts[1]));
    return {
      id: payload.id,
      email: payload.email,
      username: payload.username,
      role: payload.role as 'admin' | 'user' | 'viewer' | undefined,
    };
  } catch (e) {
    console.error('Failed to parse token payload:', e);
    return null;
  }
};

// 重置密码
export const resetPassword = async (email: string): Promise<void> => {
  // 实际项目中，这里应该调用后端的重置密码API
  console.log('Sending password reset email to:', email);
  // 模拟API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 500);
  });
};

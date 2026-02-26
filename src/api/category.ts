import api from './index';
import type { Category, CategoryResponse } from '@/api/types/api';

// 创建新分类
export const createCategory = async (categoryData: {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
}): Promise<Category> => {
  const response = await api.post<Category>('/categories', categoryData);
  return response.data;
};

// 获取所有分类
export const getCategories = async (): Promise<CategoryResponse> => {
  const response = await api.get<CategoryResponse>('/categories');
  return response.data;
};

// 更新分类
export const updateCategory = async (
  id: string,
  categoryData: {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
  }
): Promise<Category> => {
  const response = await api.put<Category>(`/categories/${id}`, categoryData);
  return response.data;
};

// 删除分类
export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};

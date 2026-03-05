import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse, Category, CategoryResponse, CategoryTreeNode } from '@/api/types/api';

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败');
  }
  return resp.data;
};

// 创建新分类（POST /api/categories）
export const createCategory = async (categoryData: {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
}): Promise<Category> => {
  const { data } = await api.post<ApiResponse<Category>>(withApiPrefix('/categories'), categoryData);
  return unwrap(data);
};

// 获取所有分类（GET /api/categories）—— 兼容多种返回格式
export const getCategories = async (): Promise<CategoryResponse> => {
  const { data } = await api.get(withApiPrefix('/categories'));
  const resp: any = data;

  // 1) 直接返回数组：Category[]
  if (Array.isArray(resp)) {
    return { categories: resp };
  }

  // 2) 返回 { categories: Category[] }
  if (resp && Array.isArray(resp.categories)) {
    return resp as CategoryResponse;
  }

  // 3) 返回 { data: Category[] } 或 { data: { categories: Category[] } }
  if (resp && resp.data) {
    if (Array.isArray(resp.data)) {
      return { categories: resp.data };
    }
    if (Array.isArray(resp.data.categories)) {
      return resp.data as CategoryResponse;
    }
  }

  // 4) 返回 ApiResponse<CategoryResponse>
  if (typeof resp?.success === 'boolean') {
    const apiResp = resp as ApiResponse<CategoryResponse | Category[] | null>;
    if (!apiResp.data) {
      return { categories: [] };
    }
    if (Array.isArray(apiResp.data)) {
      return { categories: apiResp.data as Category[] };
    }
    if (Array.isArray((apiResp.data as any).categories)) {
      return apiResp.data as CategoryResponse;
    }
    return { categories: [] };
  }

  throw new Error('Unexpected categories response format');
};

// 更新分类（PUT /api/categories/:id）
export const updateCategory = async (
  id: string,
  categoryData: {
    name?: string;
    description?: string;
    icon?: string;
    color?: string;
  }
): Promise<Category> => {
  const { data } = await api.put<ApiResponse<Category>>(withApiPrefix(`/categories/${id}`), categoryData);
  return unwrap(data);
};

// 删除分类（DELETE /api/categories/:id）
export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(withApiPrefix(`/categories/${id}`));
};

// 分类树（POST /api/categories/tree）
export const getCategoryTree = async (payload?: {
  rootId?: string | null;
}): Promise<{ nodes: CategoryTreeNode[] }> => {
  const body = {
    rootId: payload?.rootId ?? null,
  };
  const { data } = await api.post<ApiResponse<{ nodes: CategoryTreeNode[] }>>(withApiPrefix('/categories/tree'), body);
  return unwrap(data);
};

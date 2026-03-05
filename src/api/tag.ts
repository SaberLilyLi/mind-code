import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse, Tag, TagResponse, HotTagResponse } from '@/api/types/api';

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败');
  }
  return resp.data;
};

// 创建新标签（POST /api/tags）
export const createTag = async (tagData: {
  name: string;
  color?: string;
}): Promise<Tag> => {
  const { data } = await api.post<ApiResponse<Tag>>(withApiPrefix('/tags'), tagData);
  return unwrap(data);
};

// 获取所有标签（GET /api/tags）—— 兼容多种返回格式
export const getTags = async (): Promise<TagResponse> => {
  const { data } = await api.get(withApiPrefix('/tags'));
  const resp: any = data;

  // 1) 直接返回数组：Tag[]
  if (Array.isArray(resp)) {
    return { tags: resp };
  }

  // 2) 返回 { tags: Tag[] }
  if (resp && Array.isArray(resp.tags)) {
    return resp as TagResponse;
  }

  // 3) 返回 { data: Tag[] } 或 { data: { tags: Tag[] } }
  if (resp && resp.data) {
    if (Array.isArray(resp.data)) {
      return { tags: resp.data };
    }
    if (Array.isArray(resp.data.tags)) {
      return resp.data as TagResponse;
    }
  }

  // 4) 返回 ApiResponse<TagResponse>
  if (typeof resp?.success === 'boolean') {
    const apiResp = resp as ApiResponse<TagResponse | Tag[] | null>;
    if (!apiResp.data) {
      return { tags: [] };
    }
    // data 可能是 Tag[] 或 TagResponse
    if (Array.isArray(apiResp.data)) {
      return { tags: apiResp.data as Tag[] };
    }
    if (Array.isArray((apiResp.data as any).tags)) {
      return apiResp.data as TagResponse;
    }
    return { tags: [] };
  }

  throw new Error('Unexpected tags response format');
};

// 更新标签（PUT /api/tags/:id）
export const updateTag = async (
  id: string,
  tagData: { name: string; color?: string }
): Promise<Tag> => {
  const { data } = await api.put<ApiResponse<Tag>>(withApiPrefix(`/tags/${id}`), tagData);
  return unwrap(data);
};

// 删除标签（DELETE /api/tags/:id）
export const deleteTag = async (id: string): Promise<void> => {
  await api.delete(withApiPrefix(`/tags/${id}`));
};

// 标签云 / 热门标签（POST /api/tags/hot）
export const getHotTags = async (payload?: {
  limit?: number;
  from?: string;
  to?: string;
}): Promise<HotTagResponse> => {
  const body = {
    limit: payload?.limit ?? 50,
    from: payload?.from,
    to: payload?.to,
  };
  const { data } = await api.post<ApiResponse<HotTagResponse>>(withApiPrefix('/tags/hot'), body);
  return unwrap(data);
};

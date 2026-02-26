import api from './index';
import type { Tag, TagResponse } from '@/api/types/api';

// 创建新标签
export const createTag = async (tagData: {
  name: string;
  color?: string;
}): Promise<Tag> => {
  const response = await api.post<Tag>('/tags', tagData);
  return response.data;
};

// 获取所有标签
export const getTags = async (): Promise<TagResponse> => {
  const response = await api.get<TagResponse>('/tags');
  return response.data;
};

// 更新标签
export const updateTag = async (
  id: string,
  tagData: { name: string; color?: string }
): Promise<Tag> => {
  const response = await api.put<Tag>(`/tags/${id}`, tagData);
  return response.data;
};

// 删除标签
export const deleteTag = async (id: string): Promise<void> => {
  await api.delete(`/tags/${id}`);
};

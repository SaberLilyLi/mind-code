import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse, Note, NoteResponse } from '@/api/types/api';

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败');
  }
  return resp.data;
};

// 创建新笔记（POST /api/notes）
export const createNote = async (noteData: {
  title: string;
  content: string;
  content_type?: string;
  category?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
}): Promise<Note> => {
  const { data } = await api.post<ApiResponse<Note>>(withApiPrefix('/notes'), noteData);
  return unwrap(data);
};

// 获取所有笔记（GET /api/notes）
export const getNotes = async (params?: {
  category?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  limit?: number;
  page?: number;
}): Promise<NoteResponse> => {
  const query = {
    category: params?.category,
    tags: params?.tags,
    priority: params?.priority,
    limit: params?.limit ?? 20,
    page: params?.page ?? 1,
  };
  const { data } = await api.get<ApiResponse<NoteResponse>>(withApiPrefix('/notes'), { params: query });
  return unwrap(data);
};

// 更新笔记（PUT /api/notes/:id）
export const updateNote = async (
  id: string,
  noteData: {
    title?: string;
    content?: string;
    content_type?: string;
    category?: string;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
  }
): Promise<Note> => {
  const { data } = await api.put<ApiResponse<Note>>(withApiPrefix(`/notes/${id}`), noteData);
  return unwrap(data);
};

// 删除笔记（DELETE /api/notes/:id）
export const deleteNote = async (id: string): Promise<void> => {
  await api.delete(withApiPrefix(`/notes/${id}`));
};

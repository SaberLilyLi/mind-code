import api from './index';
import { Note, NoteResponse } from '../types/api';

// 创建新笔记
export const createNote = async (noteData: {
  title: string;
  content: string;
  content_type?: string;
  category?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
}): Promise<Note> => {
  const response = await api.post<Note>('/notes', noteData);
  return response.data;
};

// 获取所有笔记
export const getNotes = async (params?: {
  category?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  limit?: number;
  page?: number;
}): Promise<NoteResponse> => {
  const response = await api.get<NoteResponse>('/notes', { params });
  return response.data;
};

// 更新笔记
export const updateNote = async (
  id: string,
  noteData: {
    title: string;
    content: string;
    content_type?: string;
    category?: string;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
  }
): Promise<Note> => {
  const response = await api.put<Note>(`/notes/${id}`, noteData);
  return response.data;
};

// 删除笔记
export const deleteNote = async (id: string): Promise<void> => {
  await api.delete(`/notes/${id}`);
};

import api from './index';
import type { Document, DocumentResponse } from '@/api/types/api';

// 创建新文档
export const createDocument = async (documentData: {
  title: string;
  content: string;
  content_type?: string;
  category?: string;
  tags?: string[];
}): Promise<Document> => {
  const response = await api.post<Document>('/documents', documentData);
  return response.data;
};

// 获取所有文档
export const getDocuments = async (params?: {
  category?: string;
  tags?: string[];
  limit?: number;
  page?: number;
}): Promise<DocumentResponse> => {
  const response = await api.get<DocumentResponse>('/documents', { params });
  return response.data;
};

// 获取单个文档
export const getDocument = async (id: string): Promise<Document> => {
  const response = await api.get<Document>(`/documents/${id}`);
  return response.data;
};

// 更新文档
export const updateDocument = async (
  id: string,
  documentData: {
    title: string;
    content: string;
    content_type?: string;
    category?: string;
    tags?: string[];
  }
): Promise<Document> => {
  const response = await api.put<Document>(`/documents/${id}`, documentData);
  return response.data;
};

// 删除文档
export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};

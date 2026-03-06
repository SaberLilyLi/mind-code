import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse, Document, DocumentResponse } from '@/api/types/api';

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败');
  }
  return resp.data;
};

// 创建新文档（POST /api/documents）
export const createDocument = async (documentData: {
  title: string;
  content: string;
  content_type?: string;
  category?: string;
  tags?: string[];
  sourceFileId?: string;
  description?: string;
}): Promise<Document> => {
  const { data } = await api.post<ApiResponse<Document>>(withApiPrefix('/documents'), documentData);
  return unwrap(data);
};

// 文档查询（POST /api/documents/query）
export const getDocuments = async (params?: {
  keyword?: string;
  category?: string;
  tags?: string[];
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}): Promise<DocumentResponse> => {
  const body = {
    keyword: params?.keyword,
    category: params?.category,
    tags: params?.tags,
    sortBy: params?.sortBy,
    order: params?.order,
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
  };
  const { data } = await api.post<ApiResponse<DocumentResponse>>(withApiPrefix('/documents/query'), body);
  return unwrap(data);
};

// 获取单个文档详情（GET /api/documents/:id）
export const getDocument = async (id: string): Promise<Document> => {
  const { data } = await api.get<ApiResponse<Document>>(withApiPrefix(`/documents/${id}`));
  return unwrap(data);
};

// 更新文档（PUT /api/documents/:id）
export const updateDocument = async (
  id: string,
  documentData: {
    title?: string;
    content?: string;
    content_type?: string;
    category?: string;
    tags?: string[];
  }
): Promise<Document> => {
  const { data } = await api.put<ApiResponse<Document>>(withApiPrefix(`/documents/${id}`), documentData);
  return unwrap(data);
};

// 编辑页保存（POST /api/documents/:id/save）
export const saveDocument = async (
  id: string,
  payload: {
    title?: string;
    content?: string;
    content_type?: string;
    category?: string;
    tags?: string[];
    description?: string;
  }
): Promise<Document> => {
  const { data } = await api.post<ApiResponse<Document>>(withApiPrefix(`/documents/${id}/save`), payload);
  return unwrap(data);
};

// 编辑页保存（支持文件上传，POST /api/documents/:id/save）
export const saveDocumentWithFile = async (
  id: string,
  payload: {
    title?: string;
    content_type?: string;
    category?: string;
    tags?: string[];
    description?: string;
    file?: File | null;
    removeFile?: boolean;
  }
): Promise<Document> => {
  const formData = new FormData();
  
  if (payload.title) formData.append('title', payload.title);
  if (payload.content_type) formData.append('content_type', payload.content_type);
  if (payload.category) formData.append('category', payload.category);
  if (payload.tags && payload.tags.length > 0) {
    formData.append('tags', payload.tags.join(','));
  }
  if (payload.description !== undefined) formData.append('description', payload.description);
  if (payload.file) formData.append('file', payload.file);
  if (payload.removeFile) formData.append('removeFile', 'true');

  const { data } = await api.post<ApiResponse<Document>>(
    withApiPrefix(`/documents/${id}/save`),
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return unwrap(data);
};

// 删除文档（DELETE /api/documents/:id）
export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(withApiPrefix(`/documents/${id}`));
};

// 导出文档列表（POST /api/documents/export）—— 同步返回 Blob 由调用方处理
export const exportDocuments = async (payload: {
  scope?: 'all' | 'currentFilter';
  format?: string;
  filters?: unknown;
}): Promise<Blob> => {
  const response = await api.post(withApiPrefix('/documents/export'), payload, {
    responseType: 'blob',
  });
  return response.data as Blob;
};

// 导出单个文档文件（POST /api/documents/:id/export）
export const downloadDocumentFile = async (
  id: string,
  format = 'original',
): Promise<Blob> => {
  const response = await api.post(withApiPrefix(`/documents/${id}/export`), { format }, {
    responseType: 'blob',
  });
  return response.data as Blob;
};

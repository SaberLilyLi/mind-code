import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse } from '@/api/types/api';

interface InitiatePreviewRequest {
  documentId: string;
  reason?: string;
}

interface InitiatePreviewResponse {
  allowed: boolean;
  reasonCode: string;
  message?: string;
}

export const initiateViewerPreview = async (
  payload: InitiatePreviewRequest,
): Promise<InitiatePreviewResponse> => {
  const { data } = await api.post<ApiResponse<InitiatePreviewResponse>>(
    withApiPrefix('/viewer/previews/initiate'),
    payload,
  );
  if (!data.success) {
    throw new Error(data.message || '预览请求失败');
  }
  return data.data;
};

interface PreviewQuotaRequestPayload {
  suggestedExtraTotal?: number;
  comment?: string;
}

export const createPreviewQuotaRequest = async (
  payload: PreviewQuotaRequestPayload,
): Promise<void> => {
  const { data } = await api.post<ApiResponse<unknown>>(
    withApiPrefix('/viewer/preview-quota/requests'),
    payload,
  );
  if (!data.success) {
    throw new Error(data.message || '申请预览配额失败');
  }
};


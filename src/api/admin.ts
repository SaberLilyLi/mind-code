import api from './index';
import { withApiPrefix } from './path';
import type { ApiResponse } from '@/api/types/api';

// 用户列表与详情（对齐 API_DOCUMENTATION.md § 二.4）

export interface AdminUserSummary {
  _id: string;
  email: string;
  username: string;
  role: 'admin' | 'user' | 'viewer';
  avatarUrl?: string;
  createdAt?: string;
}

export interface AdminUsersQueryResult {
  users: AdminUserSummary[];
  total: number;
  page: number;
  limit: number;
}

export const queryAdminUsers = async (payload?: {
  role?: 'admin' | 'user' | 'viewer' | ('admin' | 'user' | 'viewer')[];
  username?: string;
  email?: string;
  keyword?: string;
  page?: number;
  limit?: number;
}): Promise<AdminUsersQueryResult> => {
  const { data } = await api.post<ApiResponse<AdminUsersQueryResult>>(
    withApiPrefix('admin/users/query'),
    payload || {},
  );
  if (!data.success) {
    throw new Error(data.message || '获取用户列表失败');
  }
  return data.data;
};

export interface AdminUserDetail {
  basicInfo: {
    _id: string;
    email: string;
    username: string;
    role: 'admin' | 'user' | 'viewer';
  };
  documentActivityLogs?: any[];
  previewLogs?: any[];
  quotaRequests?: any[];
  currentQuotaConfig?: any;
}

export const getAdminUserDetail = async (
  userId: string,
  payload?: { includeActivityLogs?: boolean; includePreviewLogs?: boolean },
): Promise<AdminUserDetail> => {
  const { data } = await api.post<ApiResponse<AdminUserDetail>>(
    withApiPrefix(`admin/users/${userId}/detail`),
    payload || {},
  );
  if (!data.success) {
    throw new Error(data.message || '获取用户详情失败');
  }
  return data.data;
};

// 预览配额申请列表与审批

export const queryPreviewQuotaRequests = async (payload?: {
  status?: 'pending' | 'approved' | 'rejected' | 'auto_rejected';
  viewerEmail?: string;
  viewerName?: string;
}): Promise<any[]> => {
  const { data } = await api.post<ApiResponse<any[]>>(
    withApiPrefix('admin/preview-quota/requests/query'),
    payload || {},
  );
  if (!data.success) {
    throw new Error(data.message || '获取预览配额申请列表失败');
  }
  return data.data;
};

export const approvePreviewQuotaRequest = async (
  id: string,
  payload: {
    effectiveFrom?: string;
    effectiveDurationHours?: number;
    extraTotal: number;
    cooldownHours?: number;
    decisionComment?: string;
  },
): Promise<any> => {
  const { data } = await api.post<ApiResponse<any>>(
    withApiPrefix(`admin/preview-quota/requests/${id}/approve`),
    payload,
  );
  if (!data.success) {
    throw new Error(data.message || '审批预览配额失败');
  }
  return data.data;
};

export const rejectPreviewQuotaRequest = async (
  id: string,
  payload?: { decisionComment?: string },
): Promise<any> => {
  const { data } = await api.post<ApiResponse<any>>(
    withApiPrefix(`admin/preview-quota/requests/${id}/reject`),
    payload || {},
  );
  if (!data.success) {
    throw new Error(data.message || '拒绝预览配额失败');
  }
  return data.data;
};

// viewer 权限与预览配置

export const updateViewerRole = async (
  viewerId: string,
  payload: { mode: 'temporary' | 'permanent'; temporaryUntil?: string; decisionComment?: string },
): Promise<void> => {
  const { data } = await api.post<ApiResponse<unknown>>(
    withApiPrefix(`admin/viewers/${viewerId}/update-role`),
    payload,
  );
  if (!data.success) {
    throw new Error(data.message || '更新 viewer 角色失败');
  }
};

export const updateViewerPreviewConfig = async (
  viewerId: string,
  payload: { dailyLimit?: number; cooldownUntil?: string; comment?: string },
): Promise<any> => {
  const { data } = await api.post<ApiResponse<any>>(
    withApiPrefix(`admin/viewers/${viewerId}/update-preview-config`),
    payload,
  );
  if (!data.success) {
    throw new Error(data.message || '更新 viewer 预览配置失败');
  }
  return data.data;
};


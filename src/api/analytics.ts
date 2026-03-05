import api from './index'
import { withApiPrefix } from './path'
import type { ApiResponse, AnalyticsOverview, AnalyticsTrendPoint } from '@/api/types/api'

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败')
  }
  return resp.data
}

// 概览统计（GET /api/analytics/overview）
export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  const { data } = await api.get<ApiResponse<AnalyticsOverview>>(withApiPrefix('/analytics/overview'))
  return unwrap(data)
}

// 趋势数据（GET /api/analytics/trends）
export const getAnalyticsTrends = async (): Promise<AnalyticsTrendPoint[]> => {
  const { data } = await api.get<ApiResponse<AnalyticsTrendPoint[]>>(withApiPrefix('/analytics/trends'))
  return unwrap(data)
}


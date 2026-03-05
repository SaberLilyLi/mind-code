import api from './index'
import { withApiPrefix } from './path'
import type { ApiResponse, GraphResponseData } from '@/api/types/api'

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败')
  }
  return resp.data
}

// 知识图谱（GET /api/graph）
export const getKnowledgeGraph = async (): Promise<GraphResponseData> => {
  const { data } = await api.get<ApiResponse<GraphResponseData>>(withApiPrefix('/graph'))
  return unwrap(data)
}


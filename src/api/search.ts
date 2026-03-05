import api from './index'
import { withApiPrefix } from './path'
import type {
  ApiResponse,
  SearchApiResponseData,
  SemanticSearchResponse,
  SearchSuggestion,
  AskRequest,
  AskResponse,
} from '@/api/types/api'

const unwrap = <T>(resp: ApiResponse<T>): T => {
  if (!resp.success) {
    throw new Error(resp.message || '请求失败')
  }
  return resp.data
}

/** 顶部语义搜索 + 智能问答（POST /api/search） */
export const searchKnowledge = async (payload: {
  query: string
  topK?: number
}): Promise<SearchApiResponseData> => {
  const body = { query: payload.query, topK: payload.topK ?? 5 }
  const { data } = await api.post<ApiResponse<SearchApiResponseData>>(withApiPrefix('/search'), body)
  return unwrap(data)
}

/** 兼容旧搜索：仅返回文档列表和 query */
export const semanticSearch = async (params: {
  q: string
  limit?: number
}): Promise<SemanticSearchResponse> => {
  const res = await searchKnowledge({ query: params.q, topK: params.limit ?? 20 })
  return {
    query: res.query,
    total: res.results.length,
    results: res.results.map((r) => ({
      _id: r.documentId,
      title: r.metadata?.title ?? '',
      content: '',
      content_type: 'markdown',
      category: r.metadata?.category ?? '',
      tags: r.metadata?.tags ?? [],
      score: r.score,
      created_at: '',
      updated_at: '',
    })),
  }
}

/** 搜索建议（实时联想）—— 暂无专门接口时，本地简单实现占位 */
export const getSearchSuggestions = async (query: string): Promise<SearchSuggestion[]> => {
  if (!query || !query.trim()) return []
  // 若后端提供 /api/search/suggest，可在此改为真正的 API 调用
  return []
}

/** 智能问答（基于知识库生成答案） */
export const askQuestion = async (payload: AskRequest): Promise<AskResponse> => {
  const res = await searchKnowledge({ query: payload.question, topK: payload.top_k })
  return {
    answer: res.answer,
    sources: res.results.map((r) => ({
      document_id: r.documentId,
      title: r.metadata?.title ?? '',
      snippet: '',
    })),
  }
}

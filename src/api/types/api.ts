export interface LoginResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
  avatarUrl?: string;
  role?: 'admin' | 'user' | 'viewer';
}

export interface RegisterResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
  avatarUrl?: string;
  role?: 'admin' | 'user' | 'viewer';
}

/** 文档列表/详情中的上传人信息（query 接口必返） */
export interface DocumentUploader {
  id?: string;
  username?: string;
  email?: string;
  avatarUrl?: string;
}

export interface Document {
  _id: string;
  title: string;
  content: string;
  content_type: string;
  category: string;
  tags: string[];
  author_id?: string;
  author_name?: string;
  author_email?: string;
  /** 上传人信息（列表 query 返回） */
  uploader?: DocumentUploader;
  created_at: string;
  updated_at: string;
  excerpt?: string;
  size?: number;
  // 访问控制与共享
  visibility?: 'private' | 'public' | 'restricted';
  public_expire_at?: string | null;
  /** 公开开始时间（ISO 或时间戳毫秒），与 publicTo 组成公开时间窗口 */
  publicFrom?: string | number | null;
  /** 公开结束时间；不传或清除表示长期公开 */
  publicTo?: string | number | null;
  /** 是否禁止对外公开（仅管理员可设） */
  publicBlocked?: boolean;
  shared_with_emails?: string[];
  // 关联文件信息
  file_name?: string;
  // 文件描述 / 备注
  description?: string;
  // 当前用户是否可编辑（列表/详情返回）：'Y' | 'N' 或 boolean，仅 user 角色时按此字段判断
  canEdit?: string | boolean;
}

export interface DocumentResponse {
  documents: Document[];
  total: number;
  page: number;
  limit: number;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  content_type: string;
  category: string;
  tags: string[];
  priority: 'low' | 'medium' | 'high';
  author_id: string;
  created_at: string;
  updated_at: string;
}

export interface NoteResponse {
  notes: Note[];
  total: number;
  page: number;
  limit: number;
}

export interface Tag {
  _id: string;
  name: string;
  color: string;
  owner_id: string;
  usage_count: number;
  is_global: boolean;
  created_at: string;
  updated_at: string;
}

export interface TagResponse {
  tags: Tag[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  owner_id: string;
  is_default: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryResponse {
  categories: Category[];
}

// 通用后端响应包装结构
export interface ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  meta?: {
    timestamp: string;
    traceId?: string;
  };
}

// 顶部语义搜索 / 智能问答统一响应
export interface SearchResultMetadata {
  title: string;
  tags?: string[];
  category?: string;
}

export interface SearchApiResultItem {
  documentId: string;
  score: number;
  metadata?: SearchResultMetadata;
}

export interface SearchApiResponseData {
  query: string;
  answer: string;
  results: SearchApiResultItem[];
}

/** 语义搜索单条结果 */
export interface SearchResultItem {
  _id: string;
  title: string;
  content: string;
  content_type: string;
  category: string;
  tags: string[];
  score?: number;
  highlight?: { title?: string; content?: string };
  created_at: string;
  updated_at: string;
}

export interface SemanticSearchResponse {
  results: SearchResultItem[];
  total: number;
  query: string;
}

/** 搜索建议项 */
export interface SearchSuggestion {
  text: string;
  type: 'document' | 'tag' | 'keyword';
  id?: string;
}

/** 智能问答请求/响应（RAG） */
export interface AskRequest {
  question: string;
  document_ids?: string[];
  top_k?: number;
}

export interface AskResponse {
  answer: string;
  sources: { document_id: string; title: string; snippet?: string }[];
}

// 标签热度（标签云）
export interface HotTag {
  name: string;
  count: number;
}

export interface HotTagResponse {
  tags: HotTag[];
}

// 分类树节点
export interface CategoryTreeNode {
  id: string;
  name: string;
  parentId: string | null;
  children?: CategoryTreeNode[];
}

// 统计与可视化
export interface AnalyticsOverview {
  documents: number;
  notes: number;
}

export interface AnalyticsTrendPoint {
  date: string;
  documents: number;
  notes: number;
}

// 知识图谱
export interface GraphNode {
  id: string;
  label: string;
  type: 'document' | 'tag' | 'category';
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
}

export interface GraphResponseData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// 用户个人信息
export interface UserProfile {
  _id: string;
  email: string;
  username: string;
  avatarUrl?: string;
  role?: 'admin' | 'user' | 'viewer';
}

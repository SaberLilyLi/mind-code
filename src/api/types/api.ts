export interface LoginResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}

export interface RegisterResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}

export interface Document {
  _id: string;
  title: string;
  content: string;
  content_type: string;
  category: string;
  tags: string[];
  author_id: string;
  created_at: string;
  updated_at: string;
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
// src/types/api.ts
export interface LoginResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}

export interface RegisterResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}
// src/types/api.ts
export interface LoginResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}

export interface RegisterResponse {
  _id: string;
  email: string;
  username: string;
  token: string;
}

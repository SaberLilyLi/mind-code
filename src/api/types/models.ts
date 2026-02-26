export interface User {
  _id: string;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentModel {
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

export interface NoteModel {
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

export interface TagModel {
  _id: string;
  name: string;
  color: string;
  owner_id: string;
  usage_count: number;
  is_global: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryModel {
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

export interface Project {
  id: string;
  user_id: string;
  name: string;
  seed_topic: string;
  created_at: string;
}

export interface KeywordCluster {
  id: string;
  project_id: string;
  primary_keyword: string;
  secondary_keywords: string[];
  intent: string;
  suggested_title: string;
  created_at: string;
}

export interface Article {
  id: string;
  project_id: string;
  cluster_id: string;
  keyword: string;
  title: string;
  meta_description: string;
  outline: unknown;
  faq: unknown;
  content: string | null;
  status: "outline_generated" | "article_generated";
  created_at: string;
  updated_at: string;
}

export interface InternalLink {
  id: string;
  project_id: string;
  source_article_id: string;
  target_article_id: string;
  anchor_text: string;
  created_at: string;
}

export interface SeoScan {
  id: string;
  user_id: string;
  scan_type: "website_audit" | "seo_checker" | "ai_readiness";
  target_url: string;
  score: number;
  issues_count: number;
  result: Record<string, unknown>;
  created_at: string;
}

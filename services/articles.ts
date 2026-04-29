import { getSupabaseClient } from "@/lib/supabaseClient";
import type { Article } from "@/models/types";

export interface ArticleCreatePayload {
  project_id: string;
  cluster_id: string;
  keyword: string;
  title: string;
  meta_description: string;
  outline: unknown;
  faq: unknown;
}

export async function fetchArticles(projectId: string): Promise<Article[]> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("articles")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as Article[];
}

export async function createArticleDraft(article: ArticleCreatePayload): Promise<Article> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("articles")
    .insert({
      project_id: article.project_id,
      cluster_id: article.cluster_id,
      keyword: article.keyword,
      title: article.title,
      meta_description: article.meta_description,
      outline: article.outline,
      faq: article.faq,
      status: "outline_generated",
    })
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return response.data as Article;
}

export async function fetchArticleById(articleId: string): Promise<Article | null> {
  const supabase = getSupabaseClient();
  const response = await supabase.from("articles").select("*").eq("id", articleId).single();

  if (response.error) {
    if (response.status === 406 || response.status === 404) {
      return null;
    }
    throw response.error;
  }

  return response.data as Article;
}

export async function updateArticleContent(articleId: string, content: string): Promise<Article> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("articles")
    .update({
      content,
      status: "article_generated",
      updated_at: new Date().toISOString(),
    })
    .eq("id", articleId)
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return response.data as Article;
}

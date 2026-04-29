import { supabaseAdmin } from '@/lib/supabaseAdminClient';
import type { Article, KeywordCluster, InternalLink } from '@/models/types';
import type { ArticleCreatePayload } from '@/services/articles';
import type { KeywordClusterCreate } from '@/services/clusters';
import type { LinkSuggestion } from '@/services/internalLinks';

export async function fetchArticleByIdAdmin(articleId: string): Promise<Article | null> {
  const response = await supabaseAdmin.from('articles').select('*').eq('id', articleId).limit(1).single();

  if (response.error || !response.data) {
    return null;
  }

  return response.data as Article;
}

export async function updateArticleContentAdmin(articleId: string, content: string): Promise<Article> {
  const response = await supabaseAdmin
    .from('articles')
    .update({
      content,
      status: 'article_generated',
      updated_at: new Date().toISOString(),
    })
    .eq('id', articleId)
    .select('*')
    .single();

  if (response.error || !response.data) {
    throw response.error ?? new Error('Unable to update article content.');
  }

  return response.data as Article;
}

export async function createArticleDraftAdmin(article: ArticleCreatePayload): Promise<Article> {
  const response = await supabaseAdmin
    .from('articles')
    .insert({
      project_id: article.project_id,
      cluster_id: article.cluster_id,
      keyword: article.keyword,
      title: article.title,
      meta_description: article.meta_description,
      outline: article.outline,
      faq: article.faq,
      status: 'outline_generated',
    })
    .select('*')
    .single();

  if (response.error || !response.data) {
    throw response.error ?? new Error('Unable to create article draft.');
  }

  return response.data as Article;
}

export async function createKeywordClustersAdmin(
  projectId: string,
  clusters: KeywordClusterCreate[]
): Promise<KeywordCluster[]> {
  const rows = clusters.map((cluster) => ({
    project_id: projectId,
    primary_keyword: cluster.primary_keyword,
    secondary_keywords: cluster.secondary_keywords,
    intent: cluster.intent,
    suggested_title: cluster.suggested_title,
  }));

  const response = await supabaseAdmin.from('keyword_clusters').insert(rows).select('*');
  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as KeywordCluster[];
}

export async function fetchArticlesForProjectAdmin(projectId: string): Promise<Article[]> {
  const response = await supabaseAdmin
    .from('articles')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as Article[];
}

export async function createInternalLinksAdmin(projectId: string, links: LinkSuggestion[]): Promise<InternalLink[]> {
  const rows = links.map((link) => ({
    project_id: projectId,
    source_article_id: link.source_article_id,
    target_article_id: link.target_article_id,
    anchor_text: link.anchor_text,
  }));

  const response = await supabaseAdmin.from('internal_links').insert(rows).select('*');
  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as InternalLink[];
}

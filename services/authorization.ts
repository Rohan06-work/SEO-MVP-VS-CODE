import { supabaseAdmin } from '@/lib/supabaseAdminClient';
import { ApiError } from '@/lib/security';

export async function assertProjectOwnership(userId: string, projectId: string): Promise<void> {
  const response = await supabaseAdmin
    .from('projects')
    .select('id')
    .eq('id', projectId)
    .eq('user_id', userId)
    .limit(1)
    .single();

  if (response.error || !response.data) {
    throw new ApiError('Project not found.', 404);
  }
}

export async function assertClusterBelongsToProject(clusterId: string, projectId: string): Promise<void> {
  const response = await supabaseAdmin
    .from('keyword_clusters')
    .select('id')
    .eq('id', clusterId)
    .eq('project_id', projectId)
    .limit(1)
    .single();

  if (response.error || !response.data) {
    throw new ApiError('Keyword cluster not found in this project.', 404);
  }
}

export async function assertArticleOwnership(userId: string, articleId: string): Promise<void> {
  const article = await supabaseAdmin
    .from('articles')
    .select('id, project_id')
    .eq('id', articleId)
    .limit(1)
    .single();

  if (article.error || !article.data) {
    throw new ApiError('Article not found.', 404);
  }

  await assertProjectOwnership(userId, article.data.project_id);
}

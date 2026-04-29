import { getSupabaseClient } from "@/lib/supabaseClient";
import type { KeywordCluster } from "@/models/types";

export interface KeywordClusterCreate {
  primary_keyword: string;
  secondary_keywords: string[];
  intent: string;
  suggested_title: string;
}

export async function fetchClusters(projectId: string): Promise<KeywordCluster[]> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("keyword_clusters")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as KeywordCluster[];
}

export async function createKeywordClusters(
  projectId: string,
  clusters: KeywordClusterCreate[]
): Promise<KeywordCluster[]> {
  const supabase = getSupabaseClient();
  const rows = clusters.map((cluster) => ({
    project_id: projectId,
    primary_keyword: cluster.primary_keyword,
    secondary_keywords: cluster.secondary_keywords,
    intent: cluster.intent,
    suggested_title: cluster.suggested_title,
  }));

  const response = await supabase.from("keyword_clusters").insert(rows).select("*");
  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as KeywordCluster[];
}

import { getSupabaseClient } from "@/lib/supabaseClient";
import type { Article } from "@/models/types";

export interface LinkSuggestion {
  source_article_id: string;
  target_article_id: string;
  anchor_text: string;
}

export async function fetchInternalLinks(projectId: string) {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("internal_links")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (response.error) {
    throw response.error;
  }

  return response.data as Array<{
    source_article_id: string;
    target_article_id: string;
    anchor_text: string;
  }>;
}

export function suggestInternalLinks(articles: Article[]): LinkSuggestion[] {
  const suggestions: LinkSuggestion[] = [];
  const normalize = (text: string) => text.toLowerCase();

  const articleSearchText = articles.map((article) => {
    const outlineText = typeof article.outline === "string" ? article.outline : JSON.stringify(article.outline || "");
    const contentText = article.content ?? "";
    return {
      ...article,
      searchText: normalize(`${article.title} ${article.keyword} ${outlineText} ${contentText}`),
    };
  });

  for (const source of articleSearchText) {
    for (const target of articleSearchText) {
      if (source.id === target.id) continue;
      if (suggestions.some((item) => item.source_article_id === source.id && item.target_article_id === target.id)) {
        continue;
      }

      const targetKeyword = normalize(target.keyword);
      if (!targetKeyword) continue;

      if (source.searchText.includes(targetKeyword) && !source.searchText.includes(normalize(target.title))) {
        suggestions.push({
          source_article_id: source.id,
          target_article_id: target.id,
          anchor_text: target.title,
        });
      }
    }
  }

  return suggestions.slice(0, 12);
}

export async function createInternalLinks(projectId: string, links: LinkSuggestion[]) {
  const supabase = getSupabaseClient();
  const rows = links.map((link) => ({
    project_id: projectId,
    source_article_id: link.source_article_id,
    target_article_id: link.target_article_id,
    anchor_text: link.anchor_text,
  }));

  const response = await supabase.from("internal_links").insert(rows).select("*");
  if (response.error) {
    throw response.error;
  }

  return response.data;
}

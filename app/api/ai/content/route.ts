import { NextResponse } from "next/server";
import { fetchArticleByIdAdmin, updateArticleContentAdmin } from '@/services/serverOps';
import { generateFullArticle } from "@/lib/ai";
import { getUserFromRequest } from "@/lib/auth";
import { enforceUsageLimit } from "@/services/usage";
import { assertArticleOwnership } from "@/services/authorization";
import { parseRequestBody, requireUuid, toApiError } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody<{ articleId?: string }>(await request.json());
    const articleId = requireUuid(body.articleId, "articleId");
    await assertArticleOwnership(user.id, articleId);

    const article = await fetchArticleByIdAdmin(articleId);
    if (!article) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    await enforceUsageLimit(user.id, article.project_id, "article");

    const content = await generateFullArticle({
      title: article.title,
      keyword: article.keyword,
      metaDescription: article.meta_description,
      outline: article.outline,
      faq: article.faq,
    });

    const updated = await updateArticleContentAdmin(articleId, content);
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

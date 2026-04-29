import { NextResponse } from "next/server";
import { generateArticleOutline } from "@/lib/ai";
import { createArticleDraftAdmin } from '@/services/serverOps';
import { getUserFromRequest } from "@/lib/auth";
import { enforceUsageLimit } from "@/services/usage";
import { assertClusterBelongsToProject, assertProjectOwnership } from "@/services/authorization";
import { parseRequestBody, requireString, requireUuid, toApiError } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody<{
      projectId?: string;
      clusterId?: string;
      keyword?: string;
    }>(await request.json());

    const projectId = requireUuid(body.projectId, "projectId");
    const clusterId = requireUuid(body.clusterId, "clusterId");
    const keyword = requireString(body.keyword, "keyword", { minLength: 2, maxLength: 140 });

    await assertProjectOwnership(user.id, projectId);
    await assertClusterBelongsToProject(clusterId, projectId);

    await enforceUsageLimit(user.id, projectId, "outline");
    const outlineData = await generateArticleOutline(keyword);
    const title = String(outlineData.title ?? `SEO article for ${keyword}`);
    const metaDescription = String(outlineData.meta_description ?? "A concise SEO-friendly article summary.");
    const outline = outlineData.outline ?? {};
    const faq = outlineData.faq ?? [];

    const article = await createArticleDraftAdmin({
      project_id: projectId,
      cluster_id: clusterId,
      keyword,
      title,
      meta_description: metaDescription,
      outline,
      faq,
    });

    return NextResponse.json(article);
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { fetchArticlesForProjectAdmin, createInternalLinksAdmin } from '@/services/serverOps';
import { suggestInternalLinks } from '@/services/internalLinks';
import { assertProjectOwnership } from "@/services/authorization";
import { parseRequestBody, requireUuid, toApiError } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody<{ projectId?: string }>(await request.json());
    const projectId = requireUuid(body.projectId, "projectId");
    await assertProjectOwnership(user.id, projectId);

    const articles = await fetchArticlesForProjectAdmin(projectId);
    if (articles.length < 2) {
      return NextResponse.json({ links: [] });
    }

    const suggestions = suggestInternalLinks(articles);
    const created = await createInternalLinksAdmin(projectId, suggestions);
    return NextResponse.json(created);
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

import { NextResponse } from "next/server";
import { generateKeywordClusters } from "@/lib/ai";
import { createKeywordClustersAdmin } from "@/services/serverOps";
import { getUserFromRequest } from "@/lib/auth";
import { enforceUsageLimit } from "@/services/usage";
import { assertProjectOwnership } from "@/services/authorization";
import { parseRequestBody, requireString, requireUuid, toApiError } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody<{ projectId?: string; seedTopic?: string }>(await request.json());
    const projectId = requireUuid(body.projectId, "projectId");
    const seedTopic = requireString(body.seedTopic, "seedTopic", { minLength: 2, maxLength: 180 });

    await assertProjectOwnership(user.id, projectId);
    await enforceUsageLimit(user.id, projectId, "cluster");

    const clusters = await generateKeywordClusters(seedTopic);
    const saved = await createKeywordClustersAdmin(
      projectId,
      clusters.map((cluster) => ({
        primary_keyword: String(cluster.primary_keyword || ""),
        secondary_keywords: Array.isArray(cluster.secondary_keywords)
          ? cluster.secondary_keywords.map((keyword) => String(keyword)).filter(Boolean).slice(0, 12)
          : [],
        intent: String(cluster.intent || "informational"),
        suggested_title: String(cluster.suggested_title || cluster.primary_keyword || "SEO Article"),
      }))
    );

    return NextResponse.json(saved);
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

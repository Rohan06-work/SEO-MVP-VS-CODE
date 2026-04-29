import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getUserPlan } from "@/services/billing";
import { getUsageCount } from "@/services/usage";
import { supabaseAdmin } from "@/lib/supabaseAdminClient";
import { toApiError } from "@/lib/security";

export async function GET(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [plan, clusterUsage, outlineUsage, articleUsage, projectsCount, scansCount] = await Promise.all([
      getUserPlan(user.id),
      getUsageCount(user.id, "cluster"),
      getUsageCount(user.id, "outline"),
      getUsageCount(user.id, "article"),
      supabaseAdmin
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabaseAdmin
        .from("seo_scans")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    const safeScanCount =
      scansCount.error && scansCount.error.message.toLowerCase().includes("relation") ? 0 : (scansCount.count ?? 0);

    return NextResponse.json({
      plan: {
        slug: plan.slug,
        name: plan.name,
        price: plan.price,
        limits: {
          clusters: plan.clusterLimit,
          outlines: plan.outlineLimit,
          articles: plan.articleLimit,
        },
      },
      usage: {
        clusters: clusterUsage,
        outlines: outlineUsage,
        articles: articleUsage,
      },
      counts: {
        projects: projectsCount.count ?? 0,
        scans: safeScanCount,
      },
    });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

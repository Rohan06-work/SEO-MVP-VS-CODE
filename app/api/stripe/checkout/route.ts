import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { createCheckoutSession, type PlanSlug } from "@/services/billing";
import { ApiError, parseRequestBody, requireHttpUrl, requireString, toApiError } from "@/lib/security";

const validPlanSlugs: PlanSlug[] = ["starter", "growth", "agency"];

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = parseRequestBody<{
      planSlug?: string;
      successUrl?: string;
      cancelUrl?: string;
    }>(await request.json());
    const planSlug = requireString(body.planSlug, "planSlug");
    const successUrl = requireHttpUrl(body.successUrl, "successUrl");
    const cancelUrl = requireHttpUrl(body.cancelUrl, "cancelUrl");

    if (!validPlanSlugs.includes(planSlug as PlanSlug)) {
      throw new ApiError("Invalid planSlug.", 400);
    }

    const session = await createCheckoutSession(
      user.id,
      user.email ?? "",
      planSlug as PlanSlug,
      successUrl,
      cancelUrl
    );
    return NextResponse.json({ url: session.url });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

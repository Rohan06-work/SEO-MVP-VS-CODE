import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdminClient";
import { toApiError } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const response = await supabaseAdmin.from("users").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        role: "user",
      },
      { onConflict: "id" }
    );

    if (response.error) {
      return NextResponse.json({
        ok: false,
        skipped: true,
        reason: "profile_sync_unavailable",
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

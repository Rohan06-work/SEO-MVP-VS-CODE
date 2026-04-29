import { supabaseAdmin } from "@/lib/supabaseAdminClient";
import { getUserPlan } from "@/services/billing";
import type { Plan } from "@/lib/plans";
import { isUnlimitedUser } from "@/services/testAccess";

export type UsageType = "cluster" | "outline" | "article";

function isNonBlockingUsageError(errorMessage: string): boolean {
  const normalized = errorMessage.toLowerCase();
  return (
    normalized.includes("relation") ||
    normalized.includes("permission") ||
    normalized.includes("not found") ||
    normalized.includes("does not exist")
  );
}

function getLimitForType(plan: Plan, type: UsageType): number {
  if (type === "cluster") return plan.clusterLimit;
  if (type === "outline") return plan.outlineLimit;
  return plan.articleLimit;
}

function getPeriodStart(): string {
  const now = new Date();
  now.setUTCDate(1);
  now.setUTCHours(0, 0, 0, 0);
  return now.toISOString().split("T")[0];
}

export async function getUsageCount(userId: string, type: UsageType) {
  if (await isUnlimitedUser(userId)) {
    return 0;
  }

  const periodStart = getPeriodStart();
  const response = await supabaseAdmin
    .from("usage_records")
    .select("count")
    .eq("user_id", userId)
    .eq("type", type)
    .eq("period_start", periodStart)
    .limit(1)
    .single();

  if (response.error || !response.data) {
    return 0;
  }

  return response.data.count as number;
}

export async function incrementUsage(userId: string, projectId: string, type: UsageType, amount = 1) {
  const periodStart = getPeriodStart();
  const existing = await supabaseAdmin
    .from("usage_records")
    .select("id, count")
    .eq("user_id", userId)
    .eq("type", type)
    .eq("period_start", periodStart)
    .limit(1)
    .single();

  if (existing.error && existing.status !== 406) {
    if (isNonBlockingUsageError(existing.error.message)) {
      return null;
    }
    throw existing.error;
  }

  if (existing.data) {
    const update = await supabaseAdmin
      .from("usage_records")
      .update({ count: existing.data.count + amount })
      .eq("id", existing.data.id);
    if (update.error) {
      if (isNonBlockingUsageError(update.error.message)) {
        return null;
      }
      throw update.error;
    }
    return update.data;
  }

  const insert = await supabaseAdmin.from("usage_records").insert({
    user_id: userId,
    project_id: projectId,
    type,
    count: amount,
    period_start: periodStart,
  });

  if (insert.error) {
    if (isNonBlockingUsageError(insert.error.message)) {
      return null;
    }
    throw insert.error;
  }

  return insert.data;
}

export async function enforceUsageLimit(userId: string, projectId: string, type: UsageType) {
  if (await isUnlimitedUser(userId)) {
    return;
  }

  const plan = await getUserPlan(userId);
  const currentUsage = await getUsageCount(userId, type);
  const limit = getLimitForType(plan, type);

  if (currentUsage + 1 > limit) {
    throw new Error(`Your plan has reached the monthly ${type} limit of ${limit}. Upgrade to continue.`);
  }

  await incrementUsage(userId, projectId, type, 1);
}

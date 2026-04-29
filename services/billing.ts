import { stripe } from "@/lib/stripeClient";
import { supabaseAdmin } from "@/lib/supabaseAdminClient";
import { plans } from "@/lib/plans";
import { getUnlimitedPlan, isUnlimitedUser } from "@/services/testAccess";

export type PlanSlug = "starter" | "growth" | "agency";

export function getPlanBySlug(planSlug: string) {
  return plans.find((plan) => plan.slug === planSlug) ?? plans[0];
}

export async function getUserPlan(userId: string) {
  if (await isUnlimitedUser(userId)) {
    return getUnlimitedPlan();
  }

  const response = await supabaseAdmin
    .from("subscriptions")
    .select("plan_id, status, current_period_end")
    .eq("user_id", userId)
    .order("current_period_end", { ascending: false })
    .limit(1)
    .single();

  if (response.error || !response.data) {
    return plans[0];
  }

  return getPlanBySlug(response.data.plan_id);
}

export async function upsertSubscription(
  userId: string,
  stripeSubscriptionId: string,
  planId: string,
  status: string,
  currentPeriodEnd: string | null
) {
  const response = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: stripeSubscriptionId,
      plan_id: planId,
      status,
      current_period_end: currentPeriodEnd,
    },
    { onConflict: "stripe_subscription_id" }
  );

  if (response.error) {
    throw response.error;
  }

  return response.data;
}

export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  planSlug: PlanSlug,
  successUrl: string,
  cancelUrl: string
) {
  const plan = getPlanBySlug(planSlug);
  if (!plan.stripePriceId) {
    throw new Error(`Stripe price ID for plan ${planSlug} is not configured.`);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: userEmail,
    line_items: [
      {
        price: plan.stripePriceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      user_id: userId,
      plan_slug: planSlug,
    },
  });

  return session;
}

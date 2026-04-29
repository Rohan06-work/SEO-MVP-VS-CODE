import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripeClient";
import { upsertSubscription } from "@/services/billing";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
if (!webhookSecret) {
  throw new Error("Missing STRIPE_WEBHOOK_SECRET environment variable.");
}

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: "Webhook signature verification failed." }, { status: 400 });
  }

  const handleSubscriptionEvent = async (subscription: any, metadata?: any) => {
    const userId = metadata?.user_id ?? subscription.metadata?.user_id;
    const planSlug = metadata?.plan_slug ?? subscription.metadata?.plan_slug;
    if (!userId || !planSlug) {
      return;
    }

    const status = subscription.status;
    const periodEnd = subscription.current_period_end
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null;

    await upsertSubscription(userId, subscription.id, planSlug, status, periodEnd);
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as any;
      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(session.subscription);
        await handleSubscriptionEvent(subscription, session.metadata);
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as any;
      await handleSubscriptionEvent(subscription);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

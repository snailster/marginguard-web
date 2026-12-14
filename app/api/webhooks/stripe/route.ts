import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSupabaseClient } from "../../../../lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.json(
      { error: "STRIPE_SECRET_KEY not configured" },
      { status: 500 }
    );
  }

  const stripe = new Stripe(stripeKey);
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const supabase = getSupabaseClient();

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;

    // A. Pro Subscription Upgrade Checkout
    if (
      session.mode === "subscription" ||
      session.metadata?.type === "pro_upgrade"
    ) {
      const companyName = (session.metadata?.companyName || "").trim();
      const customerId =
        typeof session.customer === "string"
          ? session.customer
          : session.customer?.id || null;
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id || null;

      if (supabase && companyName) {
        await supabase.from("company_subscriptions").upsert(
          {
            company_key: companyName.toLowerCase(),
            company_name: companyName,
            contractor_email: (session.customer_details?.email || "").trim() || null,
            plan: "pro",
            status: "active",
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "company_key" }
        );
      }
      return NextResponse.json({ received: true });
    }

    // B. One-time Change Order Client Payment
    const orderId =
      session.metadata?.orderId ||
      session.metadata?.order_id ||
      session.client_reference_id;

    if (orderId && supabase) {
      await supabase
        .from("change_orders")
        .update({
          status: "paid",
          paid_method: "stripe",
          paid_at: new Date().toISOString(),
        })
        .eq("order_id", orderId);
    }
  }

  if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const sub = event.data.object as Stripe.Subscription;
    const companyName = (sub.metadata?.companyName || "").trim();
    const isActive =
      event.type !== "customer.subscription.deleted" &&
      (sub.status === "active" || sub.status === "trialing");

    if (supabase && companyName) {
      await supabase
        .from("company_subscriptions")
        .update({
          plan: isActive ? "pro" : "free",
          status: sub.status,
          updated_at: new Date().toISOString(),
        })
        .eq("company_key", companyName.toLowerCase());
    }
  }

  return NextResponse.json({ received: true });
}

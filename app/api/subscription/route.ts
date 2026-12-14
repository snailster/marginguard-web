import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSupabaseClient } from "../../../lib/supabase";

export const runtime = "nodejs";

const PLATFORM_FEE_PCT = Math.max(
  0,
  Number(process.env.STRIPE_PLATFORM_FEE_PCT || process.env.NEXT_PUBLIC_STRIPE_PLATFORM_FEE_PCT || 1.5)
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const company = (searchParams.get("company") || "").trim();
  if (!company) {
    return NextResponse.json({
      plan: "free",
      unlimited: true,
      platformFeePct: PLATFORM_FEE_PCT,
    });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      plan: "free",
      unlimited: true,
      platformFeePct: PLATFORM_FEE_PCT,
      source: "local",
    });
  }

  const { data: sub } = await supabase
    .from("company_subscriptions")
    .select("plan, status, stripe_customer_id, stripe_subscription_id")
    .eq("company_key", company.toLowerCase())
    .maybeSingle();

  const isPro =
    sub?.plan === "pro" &&
    (sub?.status === "active" || sub?.status === "trialing");

  return NextResponse.json({
    plan: isPro ? "pro" : "free",
    unlimited: true,
    platformFeePct: isPro ? 0 : PLATFORM_FEE_PCT,
    stripeCustomerId: sub?.stripe_customer_id || null,
    source: "supabase",
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      companyName?: string;
      contractorEmail?: string;
    };

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey || !body.sessionId) {
      return NextResponse.json(
        { error: "Missing sessionId or Stripe key" },
        { status: 400 }
      );
    }

    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.retrieve(body.sessionId);

    const isPaidOrActive =
      session.payment_status === "paid" || session.status === "complete";
    if (!isPaidOrActive) {
      return NextResponse.json({ activated: false, plan: "free" });
    }

    const resolvedCompany = (
      session.metadata?.companyName ||
      body.companyName ||
      ""
    ).trim();

    const customerId =
      typeof session.customer === "string"
        ? session.customer
        : session.customer?.id || null;

    const subscriptionId =
      typeof session.subscription === "string"
        ? session.subscription
        : session.subscription?.id || null;

    const supabase = getSupabaseClient();
    if (supabase && resolvedCompany) {
      await supabase.from("company_subscriptions").upsert(
        {
          company_key: resolvedCompany.toLowerCase(),
          company_name: resolvedCompany,
          contractor_email:
            (body.contractorEmail || session.customer_details?.email || "").trim() || null,
          plan: "pro",
          status: "active",
          stripe_customer_id: customerId,
          stripe_subscription_id: subscriptionId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "company_key" }
      );
    }

    return NextResponse.json({
      activated: true,
      plan: "pro",
      platformFeePct: 0,
      stripeCustomerId: customerId,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify Pro subscription";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

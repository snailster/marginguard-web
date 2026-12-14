import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSupabaseClient } from "../../../lib/supabase";

export const runtime = "nodejs";

const FREE_MONTHLY_LIMIT = Math.max(
  1,
  Number(process.env.NEXT_PUBLIC_FREE_MONTHLY_LIMIT || 3)
);

function monthStartIso(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0)).toISOString();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const company = (searchParams.get("company") || "").trim();
  if (!company) {
    return NextResponse.json({
      plan: "free",
      monthlyCount: 0,
      limit: FREE_MONTHLY_LIMIT,
    });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      plan: "free",
      monthlyCount: 0,
      limit: FREE_MONTHLY_LIMIT,
      source: "local",
    });
  }

  const companyKey = company.toLowerCase();
  const [{ data: sub }, { count }] = await Promise.all([
    supabase
      .from("company_subscriptions")
      .select("plan, status, stripe_customer_id, stripe_subscription_id")
      .eq("company_key", companyKey)
      .maybeSingle(),
    supabase
      .from("change_orders")
      .select("id", { count: "exact", head: true })
      .ilike("company_name", company)
      .gte("created_at", monthStartIso()),
  ]);

  const isPro =
    sub?.plan === "pro" &&
    (sub?.status === "active" || sub?.status === "trialing");

  return NextResponse.json({
    plan: isPro ? "pro" : "free",
    monthlyCount: count ?? 0,
    limit: FREE_MONTHLY_LIMIT,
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
      stripeCustomerId: customerId,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify Pro subscription";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

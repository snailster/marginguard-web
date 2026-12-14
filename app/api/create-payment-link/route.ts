import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSupabaseClient } from "../../../lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const {
      orderId,
      companyName,
      scope,
      total,
      clientEmail,
      connectedAccountId,
    } = body as {
      orderId?: string;
      companyName?: string;
      scope?: string;
      total?: number;
      clientEmail?: string;
      connectedAccountId?: string;
    };

    const amountCents = Math.round(Number(total || 0) * 100);
    if (!amountCents || amountCents < 50) {
      return NextResponse.json(
        { error: "Invalid payment amount" },
        { status: 400 }
      );
    }

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://marginguard.vercel.app";

    const cleanCompany = (companyName || "").trim();
    const defaultFeePct = Math.max(
      0,
      Number(process.env.STRIPE_PLATFORM_FEE_PCT || process.env.NEXT_PUBLIC_STRIPE_PLATFORM_FEE_PCT || 1.5)
    );

    let effectiveFeePct = defaultFeePct;
    const supabase = getSupabaseClient();
    if (supabase && cleanCompany) {
      const { data: sub } = await supabase
        .from("company_subscriptions")
        .select("plan, status")
        .eq("company_key", cleanCompany.toLowerCase())
        .maybeSingle();

      if (
        sub?.plan === "pro" &&
        (sub?.status === "active" || sub?.status === "trialing")
      ) {
        effectiveFeePct = 0;
      }
    }

    const feeCents =
      connectedAccountId && effectiveFeePct > 0
        ? Math.round(amountCents * (effectiveFeePct / 100))
        : 0;

    const stripe = new Stripe(stripeKey);

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: clientEmail || undefined,
        client_reference_id: orderId || undefined,
        metadata: {
          orderId: orderId || "",
          companyName: cleanCompany,
          platformFeePct: String(effectiveFeePct),
        },
        ...(feeCents >= 1
          ? {
              payment_intent_data: {
                application_fee_amount: feeCents,
              },
            }
          : {}),
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: amountCents,
              product_data: {
                name: `${cleanCompany || "Margin Guarda"} - Change Order ${orderId || ""}`.trim(),
                description: scope ? scope.slice(0, 450) : undefined,
              },
            },
          },
        ],
        success_url: `${origin}/?paid=1&orderId=${encodeURIComponent(orderId || "")}`,
        cancel_url: `${origin}/?canceled=1&orderId=${encodeURIComponent(orderId || "")}`,
      },
      connectedAccountId ? { stripeAccount: connectedAccountId } : undefined
    );

    return NextResponse.json({
      paymentUrl: session.url,
      platformFeePct: effectiveFeePct,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create Stripe payment link";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

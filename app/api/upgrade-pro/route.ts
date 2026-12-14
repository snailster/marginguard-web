import { NextResponse } from "next/server";
import Stripe from "stripe";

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

    const body = (await request.json()) as {
      companyName?: string;
      userName?: string;
      contractorEmail?: string;
    };

    const companyName = (body.companyName || "").trim();
    if (!companyName) {
      return NextResponse.json(
        { error: "Company name is required" },
        { status: 400 }
      );
    }

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://marginguard.vercel.app";

    const stripe = new Stripe(stripeKey);
    const configuredPriceId = (process.env.STRIPE_PRO_PRICE_ID || "").trim();
    const monthlyCents = Math.max(
      500,
      Number(process.env.STRIPE_PRO_MONTHLY_CENTS || 2900)
    );

    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
      ? { price: configuredPriceId, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: monthlyCents,
            recurring: { interval: "month" },
            product_data: {
              name: "Margin Guarda Pro — 0% Platform Fee & CSV Accounting Suite",
              description:
                "0% Margin Guarda platform fee on Stripe payment links, 1-click CSV tax/accounting exports, and unlimited change orders.",
            },
          },
        };

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: (body.contractorEmail || "").trim() || undefined,
      client_reference_id: companyName.toLowerCase(),
      metadata: {
        type: "pro_upgrade",
        companyName,
        userName: (body.userName || "").trim(),
      },
      subscription_data: {
        metadata: {
          type: "pro_upgrade",
          companyName,
        },
      },
      line_items: [lineItem],
      success_url: `${origin}/?pro_upgraded=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?pro_canceled=1`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to start Pro checkout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

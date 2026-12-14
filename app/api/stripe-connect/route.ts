import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY not configured on server" },
        { status: 400 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { companyName, contractorEmail, existingAccountId } = await req.json();
    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://marginguard-web-kappa.vercel.app";

    let accountId = existingAccountId;
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "standard",
        email: contractorEmail || undefined,
        business_profile: {
          name: companyName || undefined,
        },
      });
      accountId = account.id;
    }

    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${origin}/?stripe_refresh=1`,
      return_url: `${origin}/?stripe_connected=${encodeURIComponent(accountId)}`,
      type: "account_onboarding",
    });

    return NextResponse.json({ url: accountLink.url, accountId });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

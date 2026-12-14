import { NextResponse } from "next/server";
import { getSupabaseClient, ChangeOrderRecord } from "../../../lib/supabase";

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
    return NextResponse.json({ orders: [], source: "none" });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ orders: [], source: "local" });
  }

  const { data, error } = await supabase
    .from("change_orders")
    .select("*")
    .ilike("company_name", company)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json(
      { orders: [], source: "local", error: error.message },
      { status: 200 }
    );
  }

  return NextResponse.json({
    orders: (data as ChangeOrderRecord[]) || [],
    source: "supabase",
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ChangeOrderRecord>;
    if (!body.order_id || !body.company_name || !body.scope) {
      return NextResponse.json(
        { error: "Missing required order fields" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ saved: false, source: "local" });
    }

    const cleanCompany = body.company_name.trim();
    const companyKey = cleanCompany.toLowerCase();

    const [{ data: sub }, { count: monthlyCount }] = await Promise.all([
      supabase
        .from("company_subscriptions")
        .select("plan, status")
        .eq("company_key", companyKey)
        .maybeSingle(),
      supabase
        .from("change_orders")
        .select("id", { count: "exact", head: true })
        .ilike("company_name", cleanCompany)
        .gte("created_at", monthStartIso()),
    ]);

    const isPro =
      sub?.plan === "pro" &&
      (sub?.status === "active" || sub?.status === "trialing");

    if (!isPro && (monthlyCount ?? 0) >= FREE_MONTHLY_LIMIT) {
      return NextResponse.json(
        {
          saved: false,
          code: "PRO_REQUIRED",
          error: `Monthly free limit of ${FREE_MONTHLY_LIMIT} change orders reached. Upgrade to Pro for unlimited orders.`,
          monthlyCount: monthlyCount ?? FREE_MONTHLY_LIMIT,
          limit: FREE_MONTHLY_LIMIT,
        },
        { status: 402 }
      );
    }

    const payload: ChangeOrderRecord = {
      order_id: body.order_id,
      company_name: cleanCompany,
      user_name: (body.user_name || "").trim(),
      contractor_email: (body.contractor_email || "").trim(),
      client_name: (body.client_name || "").trim(),
      client_emails: Array.isArray(body.client_emails) ? body.client_emails : [],
      scope: body.scope,
      lang: body.lang || "EN",
      dialect: body.dialect || "es-MX",
      hours: Number(body.hours || 0),
      hourly_rate: Number(body.hourly_rate || 0),
      materials_cost: Number(body.materials_cost || 0),
      markup_pct: Number(body.markup_pct || 0),
      tax_pct: Number(body.tax_pct || 0),
      subtotal: Number(body.subtotal || 0),
      tax: Number(body.tax || 0),
      total: Number(body.total || 0),
      status: body.status === "paid" ? "paid" : "unpaid",
      payment_url: body.payment_url || null,
      venmo_handle: (body.venmo_handle || "").trim(),
      cash_app_tag: (body.cash_app_tag || "").trim(),
      paid_method: body.paid_method || null,
      paid_at: body.paid_at || null,
    };

    const { data, error } = await supabase
      .from("change_orders")
      .upsert(payload, { onConflict: "order_id" })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { saved: false, source: "local", error: error.message },
        { status: 200 }
      );
    }

    return NextResponse.json({
      saved: true,
      source: "supabase",
      order: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save change order" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      order_id?: string;
      status?: "paid" | "unpaid";
      paid_method?: string;
    };

    if (!body.order_id) {
      return NextResponse.json({ error: "Missing order_id" }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ updated: false, source: "local" });
    }

    const nextStatus = body.status === "unpaid" ? "unpaid" : "paid";
    const { data, error } = await supabase
      .from("change_orders")
      .update({
        status: nextStatus,
        paid_method: nextStatus === "paid" ? body.paid_method || "manual" : null,
        paid_at: nextStatus === "paid" ? new Date().toISOString() : null,
      })
      .eq("order_id", body.order_id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { updated: false, error: error.message },
        { status: 200 }
      );
    }

    return NextResponse.json({
      updated: true,
      source: "supabase",
      order: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update status" },
      { status: 500 }
    );
  }
}

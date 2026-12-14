import { NextResponse } from "next/server";
import { getSupabaseClient, ChangeOrderRecord } from "../../../lib/supabase";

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
    .limit(250);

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

    const payload: ChangeOrderRecord = {
      order_id: body.order_id,
      company_name: body.company_name.trim(),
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

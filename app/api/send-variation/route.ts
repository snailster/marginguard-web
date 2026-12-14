import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      companyName,
      userName,
      clientName,
      clientEmails,
      clientEmail,
      contractorEmail,
      scope,
      subtotal,
      tax,
      total,
      date,
      lang,
      pdfBase64,
      paymentUrl,
      venmoHandle,
      cashAppTag,
    } = body;

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "Margin Guarda <onboarding@resend.dev>";

    const rawList: unknown[] = [
      ...(Array.isArray(clientEmails) ? clientEmails : []),
      clientEmail,
      contractorEmail,
    ];

    const recipients = Array.from(
      new Set(
        rawList
          .filter((e): e is string => typeof e === "string")
          .map((e) => e.trim())
          .filter((e) => e.includes("@"))
      )
    );

    if (!apiKey || recipients.length === 0) {
      return NextResponse.json({
        success: false,
        skipped: true,
        message: "Email skipped (no RESEND_API_KEY configured or no recipient email provided).",
      });
    }

    const isEs = lang === "ES";
    const companyDisplay = companyName || "Margin Guarda Contractor";
    const subject = isEs
      ? `${companyDisplay} - Orden de Cambio Aprobada #${orderId} ($${Number(total).toFixed(2)})`
      : `${companyDisplay} - Approved Work Change Order #${orderId} ($${Number(total).toFixed(2)})`;

    const cleanVenmo = venmoHandle ? String(venmoHandle).replace(/^@/, "") : "";
    const venmoDeepLink = cleanVenmo
      ? `https://venmo.com/${encodeURIComponent(cleanVenmo)}?txn=pay&amount=${Number(total).toFixed(2)}&note=${encodeURIComponent(`Change Order #${orderId}`)}`
      : "";

    const cleanCashApp = cashAppTag ? String(cashAppTag).replace(/^\$/, "") : "";
    const cashAppDirectLink = cleanCashApp
      ? `https://cash.app/$${encodeURIComponent(cleanCashApp)}/${Number(total).toFixed(2)}`
      : "";

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #18181b;">
        <p style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.08em; color: #d97706; margin-bottom: 4px;">
          ${companyDisplay}
        </p>
        <h2 style="margin-top: 0; margin-bottom: 6px;">
          ${isEs ? "Orden de Cambio Aprobada" : "Approved Work Change Order"}
        </h2>
        <p style="color: #52525b; font-size: 14px; margin-top: 0;">
          Ref #${orderId} &bull; ${date}${userName ? ` &bull; ${isEs ? "Preparado por" : "Prepared by"} ${userName}` : ""}${clientName ? ` &bull; ${isEs ? "Cliente" : "Client"}: ${clientName}` : ""}
        </p>
        <div style="background: #f4f4f5; padding: 16px; border-radius: 10px; margin: 16px 0;">
          <p style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #71717a; margin: 0 0 6px 0;">
            ${isEs ? "Alcance Aprobado" : "Approved Scope"}
          </p>
          <p style="margin: 0; font-size: 15px; line-height: 1.5;">${scope || "-"}</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #52525b;">Subtotal</td>
            <td style="padding: 6px 0; text-align: right;">$${Number(subtotal).toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #52525b;">${isEs ? "Impuesto" : "Tax"}</td>
            <td style="padding: 6px 0; text-align: right;">$${Number(tax).toFixed(2)}</td>
          </tr>
          <tr style="border-top: 1px solid #e4e4e7; font-weight: bold; font-size: 18px;">
            <td style="padding: 10px 0;">${isEs ? "Total Aprobado" : "Total Approved"}</td>
            <td style="padding: 10px 0; text-align: right;">$${Number(total).toFixed(2)}</td>
          </tr>
        </table>

        ${
          paymentUrl
            ? `<div style="margin: 22px 0 12px; text-align: center;">
                <a href="${paymentUrl}" style="display: inline-block; background: #10b981; color: #09090b; font-weight: 800; font-size: 16px; text-decoration: none; padding: 14px 26px; border-radius: 12px;">
                  ${isEs ? "Pagar Ahora (Apple Pay / Google Pay / Tarjeta / Cash App)" : "Pay Now (Apple Pay / Google Pay / Card / Cash App)"}
                </a>
                <p style="font-size: 11px; color: #71717a; margin-top: 6px;">
                  ${isEs ? "Incluye 4.2% de cargo por procesamiento digital." : "Includes a 4.2% online payment convenience fee."}
                </p>
              </div>`
            : ""
        }

        ${
          venmoDeepLink || cashAppDirectLink
            ? `<div style="margin-top: 14px; padding-top: 14px; border-top: 1px dashed #d4d4d8; text-align: center; font-size: 13px;">
                <p style="color: #52525b; margin: 0 0 8px 0;">
                  ${isEs ? "Pago directo:" : "Direct peer-to-peer payment:"}
                </p>
                ${
                  venmoDeepLink
                    ? `<a href="${venmoDeepLink}" style="display: inline-block; margin: 4px; padding: 8px 16px; background: #008CFF; color: #fff; font-weight: 700; text-decoration: none; border-radius: 8px;">Venmo (@${cleanVenmo})</a>`
                    : ""
                }
                ${
                  cashAppDirectLink
                    ? `<a href="${cashAppDirectLink}" style="display: inline-block; margin: 4px; padding: 8px 16px; background: #00D632; color: #09090b; font-weight: 700; text-decoration: none; border-radius: 8px;">Cash App ($${cleanCashApp})</a>`
                    : ""
                }
              </div>`
            : ""
        }
      </div>
    `;

    const resendPayload: Record<string, unknown> = {
      from: fromEmail,
      to: recipients,
      subject,
      html,
    };

    if (pdfBase64) {
      resendPayload.attachments = [
        {
          filename: `Margin Guarda-${orderId}.pdf`,
          content: pdfBase64,
        },
      ];
    }

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(resendPayload),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return NextResponse.json(
        { success: false, error: errText },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

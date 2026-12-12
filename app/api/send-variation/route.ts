import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured in environment variables." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const {
      clientEmail,
      contractorEmail,
      scope,
      subtotal,
      tax,
      total,
      date,
      lang,
      pdfBase64,
      orderId,
    } = body;

    const recipients: string[] = [];
    if (clientEmail && clientEmail.includes("@")) recipients.push(clientEmail.trim());
    if (contractorEmail && contractorEmail.includes("@")) {
      recipients.push(contractorEmail.trim());
    } else if (process.env.CONTRACTOR_EMAIL) {
      recipients.push(process.env.CONTRACTOR_EMAIL);
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { skipped: true, message: "No recipient email provided." },
        { status: 200 }
      );
    }

    const resend = new Resend(apiKey);
    const isES = lang === "ES";

    const subject = isES
      ? `Orden de Cambio Aprobada #${orderId} - $${Number(total).toFixed(2)}`
      : `Approved Work Change Order #${orderId} - $${Number(total).toFixed(2)}`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1c1917; padding: 24px; border: 1px solid #e7e5e4; border-radius: 12px;">
        <h2 style="margin: 0 0 4px 0; font-size: 20px;">
          ${isES ? "Orden de Cambio Aprobada" : "Approved Work Change Order"}
        </h2>
        <p style="margin: 0 0 20px 0; color: #78716c; font-size: 13px;">
          Ref #${orderId} | ${date}
        </p>
        <div style="background: #f5f5f4; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <strong style="display: block; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #57534e; margin-bottom: 6px;">
            ${isES ? "Descripcion del Trabajo" : "Scope of Additional Work"}
          </strong>
          <p style="margin: 0; font-size: 15px; line-height: 1.5;">${scope}</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #57534e;">${isES ? "Subtotal" : "Subtotal"}</td>
            <td style="padding: 6px 0; text-align: right;">$${Number(subtotal).toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #57534e;">${isES ? "Impuesto" : "Estimated Tax"}</td>
            <td style="padding: 6px 0; text-align: right;">$${Number(tax).toFixed(2)}</td>
          </tr>
          <tr style="border-top: 2px solid #1c1917; font-weight: 700; font-size: 17px;">
            <td style="padding: 12px 0 0 0;">${isES ? "Precio Total Cotizado" : "Total Quoted Price"}</td>
            <td style="padding: 12px 0 0 0; text-align: right;">$${Number(total).toFixed(2)}</td>
          </tr>
        </table>
        <p style="margin-top: 24px; font-size: 12px; color: #78716c;">
          ${
            isES
              ? "El recibo firmado en formato PDF se adjunta a este correo."
              : "The signed PDF receipt is attached to this email for your records."
          }
        </p>
      </div>
    `;

    const attachments = pdfBase64
      ? [{ filename: `MarginGuard-Order-${orderId}.pdf`, content: pdfBase64 }]
      : [];

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "MarginGuard <onboarding@resend.dev>",
      to: recipients,
      subject,
      html,
      attachments,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error("Email route error:", err);
    return NextResponse.json(
      { error: "Failed to send variation email." },
      { status: 500 }
    );
  }
}

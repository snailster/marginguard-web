import { NextRequest, NextResponse } from "next/server";

const DIALECT_NAMES: Record<string, string> = {
  "es-MX": "Mexican Spanish (natural construction/trade terminology)",
  "es-PR": "Puerto Rican Spanish (natural Puerto Rican trade/construction terminology, using IVU for tax)",
  "es-DO": "Dominican Spanish (natural Dominican trade/construction terminology, using ITBIS for tax)",
  "es-US": "US Hispanic contractor Spanish",
  "es-ES": "Castilian Spanish (Spain)",
};

export async function POST(req: NextRequest) {
  try {
    const { text, targetLang, dialect } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ translatedText: "" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ translatedText: text });
    }

    const targetDescription =
      targetLang === "ES"
        ? DIALECT_NAMES[dialect] || "Spanish"
        : "clear, professional American English for a contractor work change order";

    const prompt = `Translate the following contractor work change order scope into ${targetDescription}. Keep trade terminology accurate, concise, and professional. Return ONLY the translated text with no quotes or commentary:\n\n${text}`;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
      }),
    });

    const data = await res.json();
    const translatedText = data?.choices?.[0]?.message?.content?.trim() || text;
    return NextResponse.json({ translatedText });
  } catch {
    return NextResponse.json({ translatedText: "" }, { status: 500 });
  }
}

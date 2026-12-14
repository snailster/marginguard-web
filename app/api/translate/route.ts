import { NextRequest, NextResponse } from "next/server";
import { SPANISH_DIALECTS, SpanishDialect } from "../../../lib/translations";

export async function POST(req: NextRequest) {
  try {
    const { text, targetLang, dialect } = await req.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ translatedText: "" });
    }

    const cleanText = text.trim();
    const isSpanish = targetLang === "ES";
    const dialectInfo = SPANISH_DIALECTS.find((d) => d.code === (dialect as SpanishDialect)) || SPANISH_DIALECTS[0];

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const systemPrompt = isSpanish
          ? `You are an expert bilingual construction and home-services translator. Translate the following work-order scope note into natural, clear, professional ${dialectInfo.regionHint}. Keep numbers, measurements, and technical details exact. Return ONLY the translated text without quotes or commentary.`
          : "You are an expert bilingual construction and home-services translator. Translate the following work-order scope note into natural, clear, professional US English. Keep numbers, measurements, and technical details exact. Return ONLY the translated text without quotes or commentary.";

        const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.2,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: cleanText },
            ],
          }),
        });

        if (aiRes.ok) {
          const data = await aiRes.json();
          const out = data?.choices?.[0]?.message?.content?.trim();
          if (out) {
            return NextResponse.json({ translatedText: out });
          }
        }
      } catch {
        // Fall through to free translation endpoint
      }
    }

    const langPair = isSpanish ? "en|es" : "es|en";
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      cleanText
    )}&langpair=${encodeURIComponent(langPair)}`;

    const fallbackRes = await fetch(url);
    if (fallbackRes.ok) {
      const fbData = await fallbackRes.json();
      const translated = fbData?.responseData?.translatedText;
      if (translated && typeof translated === "string") {
        return NextResponse.json({ translatedText: translated });
      }
    }

    return NextResponse.json({ translatedText: cleanText });
  } catch {
    return NextResponse.json(
      { error: "Translation request failed" },
      { status: 500 }
    );
  }
}

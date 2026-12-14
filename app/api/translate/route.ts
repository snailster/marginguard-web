import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { text, targetLang } = await request.json();
    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ translatedText: text || "" });
    }

    const sl = targetLang === "ES" ? "en" : "es";
    const tl = targetLang === "ES" ? "es" : "en";

    // Primary: MyMemory API (reliable server-side JSON endpoint)
    try {
      const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        text
      )}&langpair=${sl}|${tl}`;
      const mmRes = await fetch(mmUrl, { cache: "no-store" });
      if (mmRes.ok) {
        const mmData = await mmRes.json();
        const candidate = mmData?.responseData?.translatedText;
        if (
          candidate &&
          typeof candidate === "string" &&
          !candidate.toUpperCase().includes("MYMEMORY WARNING")
        ) {
          return NextResponse.json({ translatedText: candidate });
        }
      }
    } catch {
      // Fall through to secondary endpoint
    }

    // Secondary fallback: Google GTX endpoint
    const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(
      text
    )}`;
    const gRes = await fetch(gUrl, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });

    if (gRes.ok) {
      const data = await gRes.json();
      const translated = Array.isArray(data?.[0])
        ? data[0].map((chunk: [string]) => chunk?.[0] || "").join("")
        : "";
      if (translated) {
        return NextResponse.json({ translatedText: translated });
      }
    }

    return NextResponse.json({ translatedText: text, fallback: true });
  } catch {
    return NextResponse.json(
      { error: "Translation failed" },
      { status: 500 }
    );
  }
}

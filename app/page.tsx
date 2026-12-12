"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  Camera,
  Image as ImageIcon,
  Settings,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Download,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { translations, Language } from "@/lib/translations";

const PRESET_SCOPES = [
  {
    label: "Extra Labor",
    text: "Additional field labor required due to unforeseen site conditions encountered during installation.",
  },
  {
    label: "Material Run",
    text: "Additional materials sourced and delivered on-site to complete client-requested scope adjustment.",
  },
  {
    label: "Hidden Damage",
    text: "Repair of concealed structural/utility damage uncovered after opening existing work area.",
  },
  {
    label: "Client Add-On",
    text: "Additional work requested directly by client outside original contract scope.",
  },
];

export default function MarginGuardV2() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lang, setLang] = useState<Language>("EN");

  const [hourlyRate, setHourlyRate] = useState<number>(95);
  const [markupPct, setMarkupPct] = useState<number>(25);
  const [taxPct, setTaxPct] = useState<number>(8.5);
  const [contractorEmail, setContractorEmail] = useState<string>("");

  const [scope, setScope] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [hours, setHours] = useState<number>(2);
  const [materialsCost, setMaterialsCost] = useState<number>(150);
  const [clientEmail, setClientEmail] = useState<string>("");

  const [isEditingReceiptScope, setIsEditingReceiptScope] = useState(false);
  const [draftReceiptScope, setDraftReceiptScope] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const [hasSignature, setHasSignature] = useState<boolean>(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [emailStatus, setEmailStatus] = useState<"sent" | "skipped" | "error" | null>(null);
  const [orderId, setOrderId] = useState<string>("");

  const t = translations[lang];

  const laborTotal = hours * hourlyRate;
  const markedUpMaterials = materialsCost * (1 + markupPct / 100);
  const clientSubtotal = laborTotal + markedUpMaterials;
  const taxAmount = clientSubtotal * (taxPct / 100);
  const finalTotal = clientSubtotal + taxAmount;
  const silentMarkupProfit = markedUpMaterials - materialsCost;

  const todayFormatted = new Date().toLocaleDateString(
    lang === "ES" ? "es-US" : "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  );

  const handleVoiceToggle = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setScope((prev) =>
        prev
          ? `${prev} Replaced corroded shutoff valve and re-routed copper line behind vanity.`
          : "Replaced corroded shutoff valve and re-routed copper line behind vanity."
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "ES" ? "es-US" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      if (transcript) {
        setScope((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const generateSamplePhoto = () => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 520;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#292524";
    ctx.fillRect(0, 0, 800, 520);
    ctx.fillStyle = "#44403c";
    ctx.fillRect(40, 40, 720, 440);

    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(120, 260);
    ctx.lineTo(420, 260);
    ctx.lineTo(420, 410);
    ctx.stroke();

    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(390, 232, 60, 56);

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(40, 420, 720, 60);
    ctx.fillStyle = "#fafaf9";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`SITE EVIDENCE • ${new Date().toLocaleDateString()}`, 64, 458);

    setPhotoDataUrl(c.toDataURL("image/jpeg", 0.85));
  };

  useEffect(() => {
    if (step !== 4 || isConfirmed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1c1917";
    }
  }, [step, isConfirmed]);

  const getPointerPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    const mouseEvent = e as React.MouseEvent<HTMLCanvasElement>;
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasSignature) setHasSignature(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setSignatureDataUrl(null);
  };

  const buildPdfDocument = async (refId: string, sigUrl: string | null) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 56;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(28, 25, 23);
    doc.text(t.workOrderTitle, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120, 113, 108);
    doc.text(`Ref #${refId}  •  ${t.dateLabel}: ${todayFormatted}`, margin, y + 18);

    y += 42;
    doc.setDrawColor(231, 229, 228);
    doc.line(margin, y, pageWidth - margin, y);
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(87, 83, 78);
    doc.text(t.scopeHeading.toUpperCase(), margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(28, 25, 23);
    const wrappedScope = doc.splitTextToSize(scope || "-", pageWidth - margin * 2);
    doc.text(wrappedScope, margin, y);
    y += wrappedScope.length * 16 + 20;

    if (photoDataUrl) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(87, 83, 78);
      doc.text(t.photoHeading.toUpperCase(), margin, y);
      y += 12;
      try {
        doc.addImage(photoDataUrl, "JPEG", margin, y, 220, 145);
        y += 165;
      } catch {
        y += 10;
      }
    }

    doc.setDrawColor(231, 229, 228);
    doc.line(margin, y, pageWidth - margin, y);
    y += 22;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(87, 83, 78);
    doc.text(t.subtotalLabel, margin, y);
    doc.text(`$${clientSubtotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 20;

    doc.text(t.taxLabel, margin, y);
    doc.text(`$${taxAmount.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(28, 25, 23);
    doc.text(t.totalLabel, margin, y);
    doc.text(`$${finalTotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 36;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120, 113, 108);
    const wrappedNotice = doc.splitTextToSize(t.signNotice, pageWidth - margin * 2);
    doc.text(wrappedNotice, margin, y);
    y += wrappedNotice.length * 14 + 14;

    if (sigUrl) {
      doc.setDrawColor(214, 211, 209);
      doc.roundedRect(margin, y, 260, 90, 6, 6);
      doc.addImage(sigUrl, "PNG", margin + 8, y + 6, 244, 78);
      y += 106;
    }

    doc.setFontSize(9);
    doc.text(`Signed digitally via MarginGuard • ${new Date().toLocaleString()}`, margin, y);

    const dataUri = doc.output("datauristring");
    const base64 = dataUri.split(",")[1];
    return { doc, base64 };
  };

  const handleApproveAndSign = async () => {
    if (!hasSignature || isSubmitting) return;
    setIsSubmitting(true);

    const newOrderId = `MG-${Math.floor(100000 + Math.random() * 900000)}`;
    const sigUrl = canvasRef.current?.toDataURL("image/png") || null;
    setOrderId(newOrderId);
    setSignatureDataUrl(sigUrl);

    try {
      const { base64 } = await buildPdfDocument(newOrderId, sigUrl);

      if (clientEmail.trim() || contractorEmail.trim()) {
        const res = await fetch("/api/send-variation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: newOrderId,
            clientEmail: clientEmail.trim(),
            contractorEmail: contractorEmail.trim(),
            scope,
            subtotal: clientSubtotal,
            tax: taxAmount,
            total: finalTotal,
            date: todayFormatted,
            lang,
            pdfBase64: base64,
          }),
        });
        const result = await res.json();
        if (res.ok && result.success) {
          setEmailStatus("sent");
        } else if (result.skipped) {
          setEmailStatus("skipped");
        } else {
          setEmailStatus("error");
        }
      } else {
        setEmailStatus("skipped");
      }
    } catch {
      setEmailStatus("error");
    } finally {
      setIsSubmitting(false);
      setIsConfirmed(true);
    }
  };

  const handleDownloadPdf = async () => {
    const { doc } = await buildPdfDocument(orderId || "DRAFT", signatureDataUrl);
    doc.save(`MarginGuard-Order-${orderId || "Receipt"}.pdf`);
  };

  const handleReset = () => {
    setStep(1);
    setIsConfirmed(false);
    setScope("");
    setPhotoDataUrl(null);
    setHours(2);
    setMaterialsCost(150);
    setClientEmail("");
    setHasSignature(false);
    setSignatureDataUrl(null);
    setEmailStatus(null);
    setOrderId("");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900 flex flex-col font-sans antialiased">
      <header className="sticky top-0 z-30 bg-[#F5F5F4]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-amber-400 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-stone-900 text-base">
              MarginGuard
            </span>
          </div>

          {!isConfirmed && (
            <div className="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-full border border-stone-200 shadow-xs">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Step {step} of 4
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((dot) => (
                  <div
                    key={dot}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      dot === step
                        ? "w-5 bg-amber-500"
                        : dot < step
                        ? "w-2 bg-stone-800"
                        : "w-2 bg-stone-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {step < 4 && !isConfirmed ? (
            <button
              onClick={() => setShowSettings(true)}
              aria-label="Pricing Defaults"
              className="w-10 h-10 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 active:scale-95 transition"
            >
              <Settings className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex items-center bg-stone-200/80 p-1 rounded-full">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    lang === code
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-5 pb-28">
        {isConfirmed ? (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <Check className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-stone-900">
                {t.confirmedTitle}
              </h1>
              <p className="text-stone-500 text-sm mt-1">
                {t.confirmedSub} • Ref #{orderId}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
              <Mail className="w-3.5 h-3.5" />
              {emailStatus === "sent"
                ? t.emailSentBadge
                : t.emailSkippedBadge}
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 text-left border border-stone-200/70 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">{t.totalLabel}</span>
                <span className="font-bold text-lg tabular-nums">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-stone-700 line-clamp-3">{scope}</p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleDownloadPdf}
                className="w-full h-14 rounded-2xl bg-stone-900 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
              >
                <Download className="w-5 h-5" />
                {t.downloadPdfBtn}
              </button>
              <button
                onClick={handleReset}
                className="w-full h-13 rounded-2xl bg-stone-100 text-stone-800 font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.99] transition"
              >
                <RotateCcw className="w-4 h-4" />
                {t.newVariationBtn}
              </button>
            </div>
          </div>
        ) : (
          <>
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    What changed on site?
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    Speak it, tap a quick preset, or type directly below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={`w-full h-20 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-sm transition active:scale-[0.99] ${
                    isListening
                      ? "bg-red-600 text-white animate-pulse"
                      : "bg-stone-900 text-white"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-6 h-6" />
                      Listening... Tap to Stop
                    </>
                  ) : (
                    <>
                      <Mic className="w-6 h-6 text-amber-400" />
                      Tap to Speak Scope
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  {PRESET_SCOPES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setScope((prev) =>
                          prev ? `${prev} ${preset.text}` : preset.text
                        )
                      }
                      className="h-14 px-3 rounded-2xl bg-white border border-stone-200/90 shadow-xs text-stone-800 font-semibold text-sm hover:border-amber-500 active:scale-[0.98] transition text-left flex items-center justify-between"
                    >
                      <span>+ {preset.label}</span>
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Scope of Work Details
                    </label>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-stone-400 tabular-nums">
                        {scope.length} chars
                      </span>
                      {scope.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setScope("")}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    placeholder="Describe the extra work clearly for the client..."
                    className="w-full text-base text-stone-900 placeholder:text-stone-400 bg-stone-50 rounded-xl p-3.5 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    Snap site evidence
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    A quick photo prevents billing disputes later.
                  </p>
                </div>

                {photoDataUrl ? (
                  <div className="bg-white rounded-3xl p-3 border border-stone-200 shadow-xs space-y-3">
                    <img
                      src={photoDataUrl}
                      alt="Site evidence"
                      className="w-full h-64 object-cover rounded-2xl"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(null)}
                      className="w-full h-12 rounded-xl bg-red-50 text-red-700 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove & Retake Photo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="w-full h-56 rounded-3xl bg-white border-2 border-dashed border-stone-300 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-amber-500 transition shadow-xs">
                      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-stone-900 text-base">
                          Tap to Take or Upload Photo
                        </p>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Opens phone camera or gallery
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={generateSamplePhoto}
                      className="w-full h-12 rounded-2xl bg-white border border-stone-200 text-stone-700 font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition"
                    >
                      <ImageIcon className="w-4 h-4 text-stone-500" />
                      Use Sample Site Photo (Demo)
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    Price the extra work
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    Your {markupPct}% material markup and {taxPct}% tax apply automatically.
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold uppercase tracking-wide text-stone-500">
                      Extra Labor Hours
                    </span>
                    <span className="text-xs font-medium text-stone-400">
                      @ ${hourlyRate}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(0, h - 0.5))}
                      className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-900 text-3xl font-bold active:scale-95 transition"
                    >
                      −
                    </button>
                    <div className="text-center">
                      <div className="text-4xl font-extrabold tabular-nums text-stone-900">
                        {hours}
                      </div>
                      <div className="text-xs text-stone-500 font-medium">
                        hours
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 0.5)}
                      className="w-16 h-16 rounded-2xl bg-stone-900 text-white text-3xl font-bold active:scale-95 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-3">
                  <label className="text-sm font-bold uppercase tracking-wide text-stone-500 block">
                    Your Material Cost ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-stone-400">
                      $
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={materialsCost}
                      onChange={(e) =>
                        setMaterialsCost(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full h-16 pl-10 pr-4 text-3xl font-extrabold tabular-nums bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setMaterialsCost((m) => m + amt)}
                        className="flex-1 h-11 rounded-xl bg-stone-100 text-stone-800 font-bold text-sm active:scale-95 transition"
                      >
                        +${amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-stone-900 text-white rounded-3xl p-5 shadow-sm space-y-2">
                  <div className="flex justify-between items-center text-xs text-stone-400 uppercase tracking-wider font-semibold">
                    <span>Client Quote Total (Inc. Tax)</span>
                    <span className="text-emerald-400">
                      +${silentMarkupProfit.toFixed(0)} Silent Markup
                    </span>
                  </div>
                  <div className="text-4xl font-extrabold tabular-nums text-amber-400">
                    ${finalTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white rounded-3xl shadow-sm border border-stone-200/90 overflow-hidden">
                <div className="p-5 border-b border-dashed border-stone-300 flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-bold text-stone-900">
                      {t.workOrderTitle}
                    </h1>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {t.workOrderSub}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold block">
                      {

@'
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  Camera,
  Image as ImageIcon,
  Settings,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Download,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { translations, Language } from "@/lib/translations";

const PRESET_SCOPES = [
  {
    label: "Extra Labor",
    text: "Additional field labor required due to unforeseen site conditions encountered during installation.",
  },
  {
    label: "Material Run",
    text: "Additional materials sourced and delivered on-site to complete client-requested scope adjustment.",
  },
  {
    label: "Hidden Damage",
    text: "Repair of concealed structural/utility damage uncovered after opening existing work area.",
  },
  {
    label: "Client Add-On",
    text: "Additional work requested directly by client outside original contract scope.",
  },
];

export default function MarginGuardV2() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lang, setLang] = useState<Language>("EN");

  const [hourlyRate, setHourlyRate] = useState<number>(95);
  const [markupPct, setMarkupPct] = useState<number>(25);
  const [taxPct, setTaxPct] = useState<number>(8.5);
  const [contractorEmail, setContractorEmail] = useState<string>("");

  const [scope, setScope] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [hours, setHours] = useState<number>(2);
  const [materialsCost, setMaterialsCost] = useState<number>(150);
  const [clientEmail, setClientEmail] = useState<string>("");

  const [isEditingReceiptScope, setIsEditingReceiptScope] = useState(false);
  const [draftReceiptScope, setDraftReceiptScope] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const [hasSignature, setHasSignature] = useState<boolean>(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [emailStatus, setEmailStatus] = useState<"sent" | "skipped" | "error" | null>(null);
  const [orderId, setOrderId] = useState<string>("");

  const t = translations[lang];

  const laborTotal = hours * hourlyRate;
  const markedUpMaterials = materialsCost * (1 + markupPct / 100);
  const clientSubtotal = laborTotal + markedUpMaterials;
  const taxAmount = clientSubtotal * (taxPct / 100);
  const finalTotal = clientSubtotal + taxAmount;
  const silentMarkupProfit = markedUpMaterials - materialsCost;

  const todayFormatted = new Date().toLocaleDateString(
    lang === "ES" ? "es-US" : "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  );

  const handleVoiceToggle = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setScope((prev) =>
        prev
          ? `${prev} Replaced corroded shutoff valve and re-routed copper line behind vanity.`
          : "Replaced corroded shutoff valve and re-routed copper line behind vanity."
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "ES" ? "es-US" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      if (transcript) {
        setScope((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const generateSamplePhoto = () => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 520;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#292524";
    ctx.fillRect(0, 0, 800, 520);
    ctx.fillStyle = "#44403c";
    ctx.fillRect(40, 40, 720, 440);

    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(120, 260);
    ctx.lineTo(420, 260);
    ctx.lineTo(420, 410);
    ctx.stroke();

    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(390, 232, 60, 56);

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(40, 420, 720, 60);
    ctx.fillStyle = "#fafaf9";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`SITE EVIDENCE • ${new Date().toLocaleDateString()}`, 64, 458);

    setPhotoDataUrl(c.toDataURL("image/jpeg", 0.85));
  };

  useEffect(() => {
    if (step !== 4 || isConfirmed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1c1917";
    }
  }, [step, isConfirmed]);

  const getPointerPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    const mouseEvent = e as React.MouseEvent<HTMLCanvasElement>;
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasSignature) setHasSignature(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setSignatureDataUrl(null);
  };

  const buildPdfDocument = async (refId: string, sigUrl: string | null) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 56;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(28, 25, 23);
    doc.text(t.workOrderTitle, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120, 113, 108);
    doc.text(`Ref #${refId}  •  ${t.dateLabel}: ${todayFormatted}`, margin, y + 18);

    y += 42;
    doc.setDrawColor(231, 229, 228);
    doc.line(margin, y, pageWidth - margin, y);
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(87, 83, 78);
    doc.text(t.scopeHeading.toUpperCase(), margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(28, 25, 23);
    const wrappedScope = doc.splitTextToSize(scope || "-", pageWidth - margin * 2);
    doc.text(wrappedScope, margin, y);
    y += wrappedScope.length * 16 + 20;

    if (photoDataUrl) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(87, 83, 78);
      doc.text(t.photoHeading.toUpperCase(), margin, y);
      y += 12;
      try {
        doc.addImage(photoDataUrl, "JPEG", margin, y, 220, 145);
        y += 165;
      } catch {
        y += 10;
      }
    }

    doc.setDrawColor(231, 229, 228);
    doc.line(margin, y, pageWidth - margin, y);
    y += 22;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(87, 83, 78);
    doc.text(t.subtotalLabel, margin, y);
    doc.text(`$${clientSubtotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 20;

    doc.text(t.taxLabel, margin, y);
    doc.text(`$${taxAmount.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(28, 25, 23);
    doc.text(t.totalLabel, margin, y);
    doc.text(`$${finalTotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 36;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120, 113, 108);
    const wrappedNotice = doc.splitTextToSize(t.signNotice, pageWidth - margin * 2);
    doc.text(wrappedNotice, margin, y);
    y += wrappedNotice.length * 14 + 14;

    if (sigUrl) {
      doc.setDrawColor(214, 211, 209);
      doc.roundedRect(margin, y, 260, 90, 6, 6);
      doc.addImage(sigUrl, "PNG", margin + 8, y + 6, 244, 78);
      y += 106;
    }

    doc.setFontSize(9);
    doc.text(`Signed digitally via MarginGuard • ${new Date().toLocaleString()}`, margin, y);

    const dataUri = doc.output("datauristring");
    const base64 = dataUri.split(",")[1];
    return { doc, base64 };
  };

  const handleApproveAndSign = async () => {
    if (!hasSignature || isSubmitting) return;
    setIsSubmitting(true);

    const newOrderId = `MG-${Math.floor(100000 + Math.random() * 900000)}`;
    const sigUrl = canvasRef.current?.toDataURL("image/png") || null;
    setOrderId(newOrderId);
    setSignatureDataUrl(sigUrl);

    try {
      const { base64 } = await buildPdfDocument(newOrderId, sigUrl);

      if (clientEmail.trim() || contractorEmail.trim()) {
        const res = await fetch("/api/send-variation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: newOrderId,
            clientEmail: clientEmail.trim(),
            contractorEmail: contractorEmail.trim(),
            scope,
            subtotal: clientSubtotal,
            tax: taxAmount,
            total: finalTotal,
            date: todayFormatted,
            lang,
            pdfBase64: base64,
          }),
        });
        const result = await res.json();
        if (res.ok && result.success) {
          setEmailStatus("sent");
        } else if (result.skipped) {
          setEmailStatus("skipped");
        } else {
          setEmailStatus("error");
        }
      } else {
        setEmailStatus("skipped");
      }
    } catch {
      setEmailStatus("error");
    } finally {
      setIsSubmitting(false);
      setIsConfirmed(true);
    }
  };

  const handleDownloadPdf = async () => {
    const { doc } = await buildPdfDocument(orderId || "DRAFT", signatureDataUrl);
    doc.save(`MarginGuard-Order-${orderId || "Receipt"}.pdf`);
  };

  const handleReset = () => {
    setStep(1);
    setIsConfirmed(false);
    setScope("");
    setPhotoDataUrl(null);
    setHours(2);
    setMaterialsCost(150);
    setClientEmail("");
    setHasSignature(false);
    setSignatureDataUrl(null);
    setEmailStatus(null);
    setOrderId("");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-stone-900 flex flex-col font-sans antialiased">
      <header className="sticky top-0 z-30 bg-[#F5F5F4]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-amber-400 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-stone-900 text-base">
              MarginGuard
            </span>
          </div>

          {!isConfirmed && (
            <div className="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-full border border-stone-200 shadow-xs">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Step {step} of 4
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((dot) => (
                  <div
                    key={dot}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      dot === step
                        ? "w-5 bg-amber-500"
                        : dot < step
                        ? "w-2 bg-stone-800"
                        : "w-2 bg-stone-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {step < 4 && !isConfirmed ? (
            <button
              onClick={() => setShowSettings(true)}
              aria-label="Pricing Defaults"
              className="w-10 h-10 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 active:scale-95 transition"
            >
              <Settings className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex items-center bg-stone-200/80 p-1 rounded-full">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    lang === code
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-5 pb-28">
        {isConfirmed ? (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <Check className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-stone-900">
                {t.confirmedTitle}
              </h1>
              <p className="text-stone-500 text-sm mt-1">
                {t.confirmedSub} • Ref #{orderId}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
              <Mail className="w-3.5 h-3.5" />
              {emailStatus === "sent"
                ? t.emailSentBadge
                : t.emailSkippedBadge}
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 text-left border border-stone-200/70 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">{t.totalLabel}</span>
                <span className="font-bold text-lg tabular-nums">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-stone-700 line-clamp-3">{scope}</p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleDownloadPdf}
                className="w-full h-14 rounded-2xl bg-stone-900 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
              >
                <Download className="w-5 h-5" />
                {t.downloadPdfBtn}
              </button>
              <button
                onClick={handleReset}
                className="w-full h-13 rounded-2xl bg-stone-100 text-stone-800 font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.99] transition"
              >
                <RotateCcw className="w-4 h-4" />
                {t.newVariationBtn}
              </button>
            </div>
          </div>
        ) : (
          <>
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    What changed on site?
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    Speak it, tap a quick preset, or type directly below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={`w-full h-20 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-sm transition active:scale-[0.99] ${
                    isListening
                      ? "bg-red-600 text-white animate-pulse"
                      : "bg-stone-900 text-white"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-6 h-6" />
                      Listening... Tap to Stop
                    </>
                  ) : (
                    <>
                      <Mic className="w-6 h-6 text-amber-400" />
                      Tap to Speak Scope
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  {PRESET_SCOPES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setScope((prev) =>
                          prev ? `${prev} ${preset.text}` : preset.text
                        )
                      }
                      className="h-14 px-3 rounded-2xl bg-white border border-stone-200/90 shadow-xs text-stone-800 font-semibold text-sm hover:border-amber-500 active:scale-[0.98] transition text-left flex items-center justify-between"
                    >
                      <span>+ {preset.label}</span>
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Scope of Work Details
                    </label>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-stone-400 tabular-nums">
                        {scope.length} chars
                      </span>
                      {scope.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setScope("")}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    placeholder="Describe the extra work clearly for the client..."
                    className="w-full text-base text-stone-900 placeholder:text-stone-400 bg-stone-50 rounded-xl p-3.5 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    Snap site evidence
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    A quick photo prevents billing disputes later.
                  </p>
                </div>

                {photoDataUrl ? (
                  <div className="bg-white rounded-3xl p-3 border border-stone-200 shadow-xs space-y-3">
                    <img
                      src={photoDataUrl}
                      alt="Site evidence"
                      className="w-full h-64 object-cover rounded-2xl"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(null)}
                      className="w-full h-12 rounded-xl bg-red-50 text-red-700 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove & Retake Photo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="w-full h-56 rounded-3xl bg-white border-2 border-dashed border-stone-300 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-amber-500 transition shadow-xs">
                      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-stone-900 text-base">
                          Tap to Take or Upload Photo
                        </p>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Opens phone camera or gallery
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={generateSamplePhoto}
                      className="w-full h-12 rounded-2xl bg-white border border-stone-200 text-stone-700 font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition"
                    >
                      <ImageIcon className="w-4 h-4 text-stone-500" />
                      Use Sample Site Photo (Demo)
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                    Price the extra work
                  </h1>
                  <p className="text-stone-500 text-sm mt-1">
                    Your {markupPct}% material markup and {taxPct}% tax apply automatically.
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold uppercase tracking-wide text-stone-500">
                      Extra Labor Hours
                    </span>
                    <span className="text-xs font-medium text-stone-400">
                      @ ${hourlyRate}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(0, h - 0.5))}
                      className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-900 text-3xl font-bold active:scale-95 transition"
                    >
                      −
                    </button>
                    <div className="text-center">
                      <div className="text-4xl font-extrabold tabular-nums text-stone-900">
                        {hours}
                      </div>
                      <div className="text-xs text-stone-500 font-medium">
                        hours
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 0.5)}
                      className="w-16 h-16 rounded-2xl bg-stone-900 text-white text-3xl font-bold active:scale-95 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs space-y-3">
                  <label className="text-sm font-bold uppercase tracking-wide text-stone-500 block">
                    Your Material Cost ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-stone-400">
                      $
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={materialsCost}
                      onChange={(e) =>
                        setMaterialsCost(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full h-16 pl-10 pr-4 text-3xl font-extrabold tabular-nums bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setMaterialsCost((m) => m + amt)}
                        className="flex-1 h-11 rounded-xl bg-stone-100 text-stone-800 font-bold text-sm active:scale-95 transition"
                      >
                        +${amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-stone-900 text-white rounded-3xl p-5 shadow-sm space-y-2">
                  <div className="flex justify-between items-center text-xs text-stone-400 uppercase tracking-wider font-semibold">
                    <span>Client Quote Total (Inc. Tax)</span>
                    <span className="text-emerald-400">
                      +${silentMarkupProfit.toFixed(0)} Silent Markup
                    </span>
                  </div>
                  <div className="text-4xl font-extrabold tabular-nums text-amber-400">
                    ${finalTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white rounded-3xl shadow-sm border border-stone-200/90 overflow-hidden">
                <div className="p-5 border-b border-dashed border-stone-300 flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-bold text-stone-900">
                      {t.workOrderTitle}
                    </h1>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {t.workOrderSub}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold block">
                      {t.dateLabel}
                    </span>
                    <span className="text-sm font-semibold text-stone-800">
                      {todayFormatted}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        {t.scopeHeading}
                      </span>
                      {!isEditingReceiptScope && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftReceiptScope(scope);
                            setIsEditingReceiptScope(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold hover:bg-stone-200"
                        >
                          <Pencil className="w-3 h-3" />
                          {t.editBtn}
                        </button>
                      )}
                    </div>

                    {isEditingReceiptScope ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={draftReceiptScope}
                          onChange={(e) => setDraftReceiptScope(e.target.value)}
                          className="w-full p-3 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingReceiptScope(false)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-700"
                          >
                            {t.cancelBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScope(draftReceiptScope);
                              setIsEditingReceiptScope(false);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-white"
                          >
                            {t.saveBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-base text-stone-900 leading-relaxed bg-stone-50 p-3.5 rounded-xl border border-stone-200/70">
                        {scope}
                      </p>
                    )}
                  </div>

                  {photoDataUrl && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                        {t.photoHeading}
                      </span>
                      <img
                        src={photoDataUrl}
                        alt="Work evidence"
                        className="w-full h-40 object-cover rounded-2xl border border-stone-200"
                      />
                    </div>
                  )}

                  <div className="border-t border-b border-dashed border-stone-300 py-4 space-y-2">
                    <div className="flex justify-between text-sm text-stone-600">
                      <span>{t.subtotalLabel}</span>
                      <span className="tabular-nums font-medium">
                        ${clientSubtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-stone-600">
                      <span>{t.taxLabel}</span>
                      <span className="tabular-nums font-medium">
                        ${taxAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="font-bold text-stone-900 text-base">
                        {t.totalLabel}
                      </span>
                      <span className="text-3xl font-extrabold tabular-nums text-stone-900">
                        ${finalTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                      {t.emailLabel}
                    </label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full h-12 px-3.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        {t.signHeading}
                      </span>
                      {hasSignature && (
                        <button
                          type="button"
                          onClick={clearSignature}
                          className="text-xs font-semibold text-red-600"
                        >
                          {t.clearBtn}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 leading-snug">
                      {t.signNotice}
                    </p>
                    <div className="relative h-40 w-full rounded-2xl bg-stone-50 border-2 border-stone-300 overflow-hidden touch-none">
                      {!hasSignature && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-stone-400">
                          {t.signPlaceholder}
                        </span>
                      )}
                      <canvas
                        ref={canvasRef}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full h-full cursor-crosshair"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {!isConfirmed && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="h-14 px-5 rounded-2xl bg-stone-100 text-stone-800 font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <ChevronLeft className="w-5 h-5" />
                {step === 4 ? t.backBtn : "Back"}
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                disabled={step === 1 && scope.trim().length === 0}
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="flex-1 h-14 rounded-2xl bg-stone-900 disabled:bg-stone-300 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition"
              >
                {step === 1 && "Next: Snap Photo"}
                {step === 2 && (photoDataUrl ? "Next: Price It" : "Skip Photo")}
                {step === 3 && "Hand Phone to Client"}
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!hasSignature || isSubmitting}
                onClick={handleApproveAndSign}
                className={`flex-1 h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] ${
                  hasSignature
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-stone-200 text-stone-400 cursor-not-allowed"
                }`}
              >
                <Check className="w-5 h-5" />
                {isSubmitting ? t.approvingBtn : t.approveBtn}
              </button>
            )}
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-3xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-stone-900">
                  Silent Pricing Defaults
                </h2>
                <p className="text-xs text-stone-500">
                  Hidden from clients on Step 4 sign-off.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-500 block mb-1">
                  Rate ($/hr)
                </label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full h-12 px-3 rounded-xl bg-stone-50 border border-stone-200 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-500 block mb-1">
                  Markup (%)
                </label>
                <input
                  type="number"
                  value={markupPct}
                  onChange={(e) => setMarkupPct(Number(e.target.value))}
                  className="w-full h-12 px-3 rounded-xl bg-stone-50 border border-stone-200 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-500 block mb-1">
                  Tax (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value))}
                  className="w-full h-12 px-3 rounded-xl bg-stone-50 border border-stone-200 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-500 block mb-1">
                Your Office Copy Email
              </label>
              <input
                type="email"
                value={contractorEmail}
                onChange={(e) => setContractorEmail(e.target.value)}
                placeholder="office@yourcompany.com"
                className="w-full h-12 px-3.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="w-full h-13 rounded-2xl bg-stone-900 text-white font-bold"
            >
              Save Defaults
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

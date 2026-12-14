"use client";

import React, { useState, useRef, useEffect } from "react";
import {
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
  Loader2,
  Languages,
  Building2,
  User,
  LogOut,
  ArrowRight,
  Plus,
} from "lucide-react";
import {
  getTranslations,
  Language,
  SpanishDialect,
  SPANISH_DIALECTS,
} from "../lib/translations";

const PROFILE_STORAGE_KEY = "marginguard_contractor_profile_v1";

interface ContractorProfile {
  companyName: string;
  userName: string;
  contractorEmail: string;
  hourlyRate: number;
  markupPct: number;
  taxPct: number;
  dialect: SpanishDialect;
}

function MarginGuardLogoMark({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mgGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3D078" />
          <stop offset="55%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#AA8220" />
        </linearGradient>
      </defs>
      {/* Left half of outer shield & M peak */}
      <path
        d="M236 444 L108 370 L108 106 L256 172 L404 106 L404 370 L276 444"
        fill="none"
        stroke="url(#mgGoldGrad)"
        strokeWidth="30"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Inner M legs & G/guard frame */}
      <path
        d="M164 334 L164 196 L256 238 L348 196 L348 334 L298 363"
        fill="none"
        stroke="url(#mgGoldGrad)"
        strokeWidth="26"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Center rising margin arrow */}
      <path
        d="M256 444 L256 292 M218 326 L256 288 L294 326"
        fill="none"
        stroke="url(#mgGoldGrad)"
        strokeWidth="28"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function MarginGuardV2() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Contractor Account / Company State
  const [companyName, setCompanyName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [contractorEmail, setContractorEmail] = useState<string>("");

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lang, setLang] = useState<Language>("EN");
  const [dialect, setDialect] = useState<SpanishDialect>("es-MX");
  const [isTranslating, setIsTranslating] = useState(false);

  const [hourlyRate, setHourlyRate] = useState<number>(95);
  const [markupPct, setMarkupPct] = useState<number>(25);
  const [taxPct, setTaxPct] = useState<number>(8.5);

  const [scope, setScope] = useState<string>("");
  const [interimText, setInterimText] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isHoldingMicRef = useRef<boolean>(false);
  const scopeRef = useRef<string>("");
  const interimRef = useRef<string>("");

  useEffect(() => {
    scopeRef.current = scope;
  }, [scope]);

  useEffect(() => {
    interimRef.current = interimText;
  }, [interimText]);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [hours, setHours] = useState<number>(2);
  const [materialsCost, setMaterialsCost] = useState<number>(150);
  const [clientName, setClientName] = useState<string>("");
  const [clientEmails, setClientEmails] = useState<string[]>([""]);

  const [isEditingReceiptScope, setIsEditingReceiptScope] = useState(false);
  const [draftReceiptScope, setDraftReceiptScope] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const [hasSignature, setHasSignature] = useState<boolean>(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [emailStatus, setEmailStatus] = useState<"sent" | "skipped" | "error" | null>(null);
  const [orderId, setOrderId] = useState<string>("");

  // Load saved profile from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ContractorProfile>;
        if (parsed.companyName) setCompanyName(parsed.companyName);
        if (parsed.userName) setUserName(parsed.userName);
        if (parsed.contractorEmail) setContractorEmail(parsed.contractorEmail);
        if (typeof parsed.hourlyRate === "number") setHourlyRate(parsed.hourlyRate);
        if (typeof parsed.markupPct === "number") setMarkupPct(parsed.markupPct);
        if (typeof parsed.taxPct === "number") setTaxPct(parsed.taxPct);
        if (parsed.dialect) setDialect(parsed.dialect);
        if (parsed.companyName?.trim() && parsed.userName?.trim()) {
          setIsLoggedIn(true);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const persistProfile = (overrides?: Partial<ContractorProfile>) => {
    try {
      const payload: ContractorProfile = {
        companyName: overrides?.companyName ?? companyName,
        userName: overrides?.userName ?? userName,
        contractorEmail: overrides?.contractorEmail ?? contractorEmail,
        hourlyRate: overrides?.hourlyRate ?? hourlyRate,
        markupPct: overrides?.markupPct ?? markupPct,
        taxPct: overrides?.taxPct ?? taxPct,
        dialect: overrides?.dialect ?? dialect,
      };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  };

  const t = getTranslations(lang, dialect);

  const presetScopes = [
    { label: t.presetExtraLaborLabel, text: t.presetExtraLaborText },
    { label: t.presetMaterialRunLabel, text: t.presetMaterialRunText },
    { label: t.presetHiddenDamageLabel, text: t.presetHiddenDamageText },
    { label: t.presetClientAddOnLabel, text: t.presetClientAddOnText },
  ];

  const translateString = async (
    rawText: string,
    targetLang: Language,
    targetDialect: SpanishDialect = dialect
  ) => {
    if (!rawText.trim()) return rawText;

    const fromT = getTranslations(targetLang === "ES" ? "EN" : "ES", targetDialect);
    const toT = getTranslations(targetLang, targetDialect);

    let working = rawText;
    const presetPairs: [string, string][] = [
      [fromT.presetExtraLaborText, toT.presetExtraLaborText],
      [fromT.presetMaterialRunText, toT.presetMaterialRunText],
      [fromT.presetHiddenDamageText, toT.presetHiddenDamageText],
      [fromT.presetClientAddOnText, toT.presetClientAddOnText],
    ];

    for (const [src, dest] of presetPairs) {
      if (working.trim() === src.trim()) {
        return dest;
      }
      if (working.includes(src)) {
        working = working.replace(src, dest);
      }
    }

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: working, targetLang, dialect: targetDialect }),
      });
      if (!res.ok) return working;
      const data = await res.json();
      return data.translatedText || working;
    } catch {
      return working;
    }
  };

  const handleLanguageSwitch = async (nextLang: Language) => {
    if (nextLang === lang) return;
    setLang(nextLang);

    const currentScope = scopeRef.current;
    if (!currentScope.trim() && !draftReceiptScope.trim()) return;

    setIsTranslating(true);
    try {
      if (currentScope.trim()) {
        const translatedScope = await translateString(currentScope, nextLang);
        setScope(translatedScope);
      }
      if (isEditingReceiptScope && draftReceiptScope.trim()) {
        const translatedDraft = await translateString(draftReceiptScope, nextLang);
        setDraftReceiptScope(translatedDraft);
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDialectChange = async (nextDialect: SpanishDialect) => {
    if (nextDialect === dialect) return;
    setDialect(nextDialect);
    persistProfile({ dialect: nextDialect });

    const currentScope = scopeRef.current;
    if (lang !== "ES" || !currentScope.trim()) return;

    setIsTranslating(true);
    try {
      const translatedScope = await translateString(currentScope, "ES", nextDialect);
      setScope(translatedScope);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleTranslateNow = async () => {
    if (!scope.trim() || isTranslating) return;
    setIsTranslating(true);
    try {
      const translated = await translateString(scope, lang);
      setScope(translated);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !userName.trim()) return;
    persistProfile({
      companyName: companyName.trim(),
      userName: userName.trim(),
      contractorEmail: contractorEmail.trim(),
    });
    setCompanyName(companyName.trim());
    setUserName(userName.trim());
    setContractorEmail(contractorEmail.trim());
    setIsLoggedIn(true);
  };

  const handleSignOut = () => {
    setShowSettings(false);
    setIsLoggedIn(false);
  };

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

  const startHoldRecording = () => {
    if (typeof window === "undefined") return;
    isHoldingMicRef.current = true;

    const SpeechRecognition =
      (window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      }).SpeechRecognition ||
      (window as unknown as {
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      const fallbackText =
        lang === "ES"
          ? "Se reemplazó válvula de cierre corroída y se redirigió línea de cobre detrás del lavabo."
          : "Replaced corroded shutoff valve and re-routed copper line behind vanity.";
      setScope((prev) => (prev ? `${prev} ${fallbackText}` : fallbackText));
      return;
    }

    const launchRecognition = () => {
      if (!isHoldingMicRef.current) return;
      const recognition = new SpeechRecognition();
      recognition.lang = lang === "ES" ? dialect : "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognitionRef.current = recognition;
      setIsListening(true);

      recognition.onresult = (event: SpeechRecognitionResultEvent) => {
        let finalChunk = "";
        let interimChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript || "";
          if (res.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }

        if (finalChunk.trim()) {
          setScope((prev) =>
            prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()
          );
        }
        setInterimText(interimChunk);
      };

      recognition.onerror = () => {
        setInterimText("");
        if (!isHoldingMicRef.current) {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (isHoldingMicRef.current) {
          try {
            launchRecognition();
          } catch {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
          setInterimText("");
        }
      };

      try {
        recognition.start();
      } catch {
        setIsListening(false);
      }
    };

    launchRecognition();
  };

  const stopHoldRecording = async () => {
    if (!isHoldingMicRef.current) return;
    isHoldingMicRef.current = false;
    setIsListening(false);

    let combined = scopeRef.current.trim();
    if (interimRef.current.trim()) {
      const pending = interimRef.current.trim();
      combined = combined ? `${combined} ${pending}` : pending;
      setScope(combined);
      setInterimText("");
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (lang === "ES" && combined) {
      setIsTranslating(true);
      try {
        const translated = await translateString(combined, "ES");
        setScope(translated);
      } finally {
        setIsTranslating(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      isHoldingMicRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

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
    const bannerLabel = lang === "ES" ? "EVIDENCIA EN OBRA" : "SITE EVIDENCE";
    ctx.fillText(`${bannerLabel} - ${todayFormatted}`, 64, 458);

    setPhotoDataUrl(c.toDataURL("image/jpeg", 0.85));
  };

  useEffect(() => {
    if (!isLoggedIn || step !== 4 || isConfirmed) return;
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
      ctx.strokeStyle = "#09090b";
    }
  }, [isLoggedIn, step, isConfirmed]);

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
    let y = 52;

    // Company Name Header Banner
    if (companyName.trim()) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(217, 119, 6); // Amber 600
      doc.text(companyName.trim().toUpperCase(), margin, y);
      y += 22;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(24, 24, 27);
    doc.text(t.workOrderTitle, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(113, 113, 122);
    const metaParts = [
      `${t.refLabel} #${refId}`,
      `${t.dateLabel}: ${todayFormatted}`,
      userName.trim() ? `${t.preparedByLabel}: ${userName.trim()}` : "",
    ].filter(Boolean);
    doc.text(metaParts.join("  |  "), margin, y + 18);

    if (clientName.trim()) {
      y += 16;
      doc.text(
        `${lang === "ES" ? "Cliente" : "Client"}: ${clientName.trim()}`,
        margin,
        y + 18
      );
    }

    y += 40;
    doc.setDrawColor(228, 228, 231);
    doc.line(margin, y, pageWidth - margin, y);
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(82, 82, 91);
    doc.text(t.scopeHeading.toUpperCase(), margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(24, 24, 27);
    const wrappedScope = doc.splitTextToSize(scope || "-", pageWidth - margin * 2);
    doc.text(wrappedScope, margin, y);
    y += wrappedScope.length * 16 + 20;

    if (photoDataUrl) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(82, 82, 91);
      doc.text(t.photoHeading.toUpperCase(), margin, y);
      y += 12;
      try {
        doc.addImage(photoDataUrl, "JPEG", margin, y, 220, 145);
        y += 165;
      } catch {
        y += 10;
      }
    }

    doc.setDrawColor(228, 228, 231);
    doc.line(margin, y, pageWidth - margin, y);
    y += 22;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(82, 82, 91);
    doc.text(t.subtotalLabel, margin, y);
    doc.text(`$${clientSubtotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 20;

    doc.text(t.taxLabel, margin, y);
    doc.text(`$${taxAmount.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 24;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(24, 24, 27);
    doc.text(t.totalLabel, margin, y);
    doc.text(`$${finalTotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" });
    y += 34;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(113, 113, 122);
    const noticeText = t.signNotice.replace(
      "{company}",
      companyName.trim() || "the contractor"
    );
    const wrappedNotice = doc.splitTextToSize(noticeText, pageWidth - margin * 2);
    doc.text(wrappedNotice, margin, y);
    y += wrappedNotice.length * 14 + 14;

    if (sigUrl) {
      doc.setDrawColor(212, 212, 216);
      doc.roundedRect(margin, y, 260, 90, 6, 6);
      doc.addImage(sigUrl, "PNG", margin + 8, y + 6, 244, 78);
      y += 106;
    }

    doc.setFontSize(9);
    const timestamp = new Date().toLocaleString(lang === "ES" ? "es-US" : "en-US");
    const footerAttribution = companyName.trim()
      ? `${companyName.trim()} (${t.signedDigitallyPdf}) | ${timestamp}`
      : `${t.signedDigitallyPdf} | ${timestamp}`;
    doc.text(footerAttribution, margin, y);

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

      const validClientEmails = clientEmails
        .map((e) => e.trim())
        .filter((e) => e.length > 0);

      if (validClientEmails.length > 0 || contractorEmail.trim()) {
        const res = await fetch("/api/send-variation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: newOrderId,
            companyName: companyName.trim(),
            userName: userName.trim(),
            clientName: clientName.trim(),
            clientEmails: validClientEmails,
            clientEmail: validClientEmails[0] || "",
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
    const safeCo = companyName.trim().replace(/[^a-zA-Z0-9_-]/g, "_") || "MarginGuard";
    doc.save(`${safeCo}-${orderId || "ChangeOrder"}.pdf`);
  };

  const handleReset = () => {
    setStep(1);
    setIsConfirmed(false);
    setScope("");
    setInterimText("");
    setPhotoDataUrl(null);
    setHours(2);
    setMaterialsCost(150);
    setClientName("");
    setClientEmails([""]);
    setHasSignature(false);
    setSignatureDataUrl(null);
    setEmailStatus(null);
    setOrderId("");
  };

  const displayedScope = interimText
    ? scope
      ? `${scope.trim()} ${interimText}`
      : interimText
    : scope;

  // Prevent flash of login screen while checking localStorage
  if (!isHydrated) {
    return <div className="min-h-screen bg-black" />;
  }

  // LOGIN / COMPANY SETUP GATE
  if (!isLoggedIn) {
    return (
      <div className="relative min-h-screen bg-black text-white flex flex-col font-sans antialiased overflow-x-hidden">
        {/* Blueprint Grid Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[560px]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
              radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.16), transparent 62%)
            `,
            backgroundSize: "32px 32px, 32px 32px, 100% 100%",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,0) 100%)",
          }}
        />

        {/* Top Language Toggle */}
        <header className="relative z-10 max-w-lg w-full mx-auto px-4 pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border border-[#D4AF37]/80 shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center justify-center shrink-0">
              <MarginGuardLogoMark className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-white text-base">
              MarginGuard
            </span>
          </div>

          <div className="flex items-center bg-white/10 border border-white/15 p-0.5 rounded-full backdrop-blur-md">
            {(["EN", "ES"] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                  lang === code
                    ? "bg-white text-zinc-950 shadow-sm"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </header>

        {/* Centered Login Card */}
        <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 py-8 flex flex-col justify-center">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border-2 border-[#D4AF37]/85 shadow-[0_0_35px_rgba(212,175,55,0.28)] flex items-center justify-center mb-4">
              <MarginGuardLogoMark className="w-11 h-11" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              {t.loginBadge}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
              {t.loginTitle}
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-sm">
              {t.loginSub}
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="bg-white text-zinc-900 rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-600" />
                {t.companyNameLabel}
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={t.companyNamePlaceholder}
                className="w-full h-13 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-600" />
                {t.userNameLabel}
              </label>
              <input
                type="text"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder={t.userNamePlaceholder}
                className="w-full h-13 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-zinc-400" />
                {t.loginEmailLabel}
              </label>
              <input
                type="email"
                value={contractorEmail}
                onChange={(e) => setContractorEmail(e.target.value)}
                placeholder={t.loginEmailPlaceholder}
                className="w-full h-12 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={!companyName.trim() || !userName.trim()}
              className="w-full h-14 mt-2 rounded-2xl bg-zinc-950 disabled:bg-zinc-300 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition"
            >
              {t.loginContinueBtn}
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="text-[11px] text-center text-zinc-400 pt-1">
              {t.loginNote}
            </p>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col font-sans antialiased overflow-x-hidden">
      {/* Blueprint Grid Fading Smoothly into Pure Black */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[540px]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
            radial-gradient(circle at 50% 18%, rgba(245, 158, 11, 0.14), transparent 62%)
          `,
          backgroundSize: "32px 32px, 32px 32px, 100% 100%",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
        }}
      />

      <header className="sticky top-0 z-30 bg-black/75 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border border-[#D4AF37]/80 shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center justify-center shrink-0">
              <MarginGuardLogoMark className="w-5 h-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="font-bold tracking-tight text-white text-sm block truncate">
                {companyName || "MarginGuard"}
              </span>
              <span className="text-[11px] text-zinc-400 block truncate">
                {userName}
              </span>
            </div>
          </div>

          {!isConfirmed && (
            <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-full shadow-md shrink-0">
              <span className="text-[11px] font-bold text-zinc-800 uppercase tracking-wide whitespace-nowrap">
                {t.stepIndicator.replace("{step}", String(step))}
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((dot) => (
                  <div
                    key={dot}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      dot === step
                        ? "w-4 bg-amber-500"
                        : dot < step
                        ? "w-2 bg-zinc-900"
                        : "w-2 bg-zinc-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-white/10 border border-white/15 p-0.5 rounded-full backdrop-blur-md">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => handleLanguageSwitch(code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
                    lang === code
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {!isConfirmed && (
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                aria-label={t.pricingDefaultsAria}
                className="w-9 h-9 rounded-full bg-white text-zinc-900 flex items-center justify-center shadow-sm hover:bg-zinc-100 active:scale-95 transition"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {lang === "ES" && (
          <div className="border-t border-white/10 bg-black/60">
            <div className="max-w-lg mx-auto px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 shrink-0 mr-1">
                Dialecto:
              </span>
              {SPANISH_DIALECTS.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => handleDialectChange(d.code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 ${
                    dialect === d.code
                      ? "bg-amber-400 text-zinc-950 shadow-sm"
                      : "bg-white/10 text-zinc-300 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {d.shortLabel}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 pt-5 pb-28">
        {isConfirmed ? (
          <div className="bg-white text-zinc-900 rounded-3xl p-6 shadow-2xl border border-white/20 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <Check className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600 block mb-1">
                {companyName}
              </span>
              <h1 className="text-2xl font-bold text-zinc-900">
                {t.confirmedTitle}
              </h1>
              <p className="text-zinc-500 text-sm mt-1">
                {t.confirmedSub} - {t.refLabel} #{orderId}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700">
              <Mail className="w-3.5 h-3.5" />
              {emailStatus === "sent"
                ? t.emailSentBadge
                : t.emailSkippedBadge}
            </div>

            <div className="bg-zinc-50 rounded-2xl p-4 text-left border border-zinc-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">{t.totalLabel}</span>
                <span className="font-bold text-lg tabular-nums">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-zinc-700 line-clamp-3">{scope}</p>
              <p className="text-xs text-zinc-400 pt-1">
                {t.preparedByLabel}: {userName}
                {clientName ? ` • ${lang === "ES" ? "Cliente" : "Client"}: ${clientName}` : ""}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-zinc-950 to-zinc-800 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition"
              >
                <Download className="w-5 h-5" />
                {t.downloadPdfBtn}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full h-13 rounded-2xl bg-zinc-100 text-zinc-900 font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.99] transition"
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
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    {t.step1Title}
                  </h1>
                  <p className="text-slate-300 text-sm mt-1">
                    {t.step1Sub}
                  </p>
                </div>

                {/* Stylized Square App-Icon Logo Push-to-Talk Button */}
                <div className="flex flex-col items-center justify-center py-3 select-none">
                  <div className="relative flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className={`absolute -inset-3 rounded-[2rem] transition-all duration-300 ${
                        isListening
                          ? "bg-amber-400/25 blur-md scale-110"
                          : "bg-amber-500/10 blur-sm scale-100"
                      }`}
                    />

                    {isListening && (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-3xl bg-amber-400/40 animate-ping"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -inset-4 rounded-[2rem] border-2 border-amber-400/70 animate-pulse"
                        />
                      </>
                    )}

                    <button
                      type="button"
                      aria-label={isListening ? t.listeningBtn : t.speakBtn}
                      onMouseDown={startHoldRecording}
                      onMouseUp={stopHoldRecording}
                      onMouseLeave={stopHoldRecording}
                      onTouchStart={(e) => {
                        e.preventDefault();
                        startHoldRecording();
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        stopHoldRecording();
                      }}
                      onTouchCancel={stopHoldRecording}
                      onContextMenu={(e) => e.preventDefault()}
                      className={`relative z-10 w-32 h-32 rounded-3xl flex items-center justify-center touch-none transition-all duration-200 ease-out ${
                        isListening
                          ? "scale-90 bg-gradient-to-br from-amber-300 via-amber-500 to-red-600 border-4 border-white shadow-[0_0_50px_rgba(251,191,36,0.85)] rotate-2"
                          : "scale-100 bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border-4 border-[#D4AF37]/90 shadow-[0_12px_35px_rgba(0,0,0,0.75),0_0_28px_rgba(212,175,55,0.25)] hover:border-amber-300 hover:scale-105 active:scale-90"
                      }`}
                    >
                      <MarginGuardLogoMark
                        className={`w-16 h-16 transition-transform duration-200 ${
                          isListening ? "scale-110" : "scale-100"
                        }`}
                      />
                    </button>
                  </div>

                  <span
                    className={`mt-3.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                      isListening ? "text-amber-300 animate-pulse" : "text-slate-200"
                    }`}
                  >
                    {isListening ? t.listeningBtn : t.speakBtn}
                  </span>
                </div>

                {/* White Preset Pill Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  {presetScopes.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setScope((prev) =>
                          prev ? `${prev} ${preset.text}` : preset.text
                        )
                      }
                      className="h-14 px-3.5 rounded-2xl bg-white text-zinc-900 font-bold text-sm shadow-lg shadow-black/30 hover:bg-amber-50 active:scale-[0.98] transition text-left flex items-center justify-between"
                    >
                      <span>+ {preset.label}</span>
                    </button>
                  ))}
                </div>

                {/* White Scope Field */}
                <div className="bg-white text-zinc-900 rounded-2xl p-4 shadow-xl shadow-black/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                      {t.scopeDetailsLabel}
                      {isTranslating && (
                        <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                      )}
                    </label>
                    <div className="flex items-center gap-2.5">
                      {displayedScope.length > 0 && (
                        <button
                          type="button"
                          disabled={isTranslating}
                          onClick={handleTranslateNow}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold hover:bg-amber-200 transition"
                        >
                          <Languages className="w-3 h-3" />
                          {t.translateNowBtn}
                        </button>
                      )}
                      <span className="text-xs text-zinc-400 tabular-nums">
                        {displayedScope.length} {t.charsLabel}
                      </span>
                      {displayedScope.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setScope("");
                            setInterimText("");
                          }}
                          className="text-xs font-bold text-red-600 hover:underline"
                        >
                          {t.clearScopeBtn}
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={displayedScope}
                    onChange={(e) => {
                      setInterimText("");
                      setScope(e.target.value);
                    }}
                    placeholder={t.scopePlaceholder}
                    className={`w-full text-base text-zinc-900 placeholder:text-zinc-400 bg-white rounded-xl p-3.5 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none transition-opacity ${
                      isTranslating ? "opacity-60" : "opacity-100"
                    }`}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    {t.step2Title}
                  </h1>
                  <p className="text-slate-300 text-sm mt-1">
                    {t.step2Sub}
                  </p>
                </div>

                {photoDataUrl ? (
                  <div className="bg-white text-zinc-900 rounded-3xl p-3 shadow-xl shadow-black/40 space-y-3">
                    <img
                      src={photoDataUrl}
                      alt={t.siteEvidenceAlt}
                      className="w-full h-64 object-cover rounded-2xl"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(null)}
                      className="w-full h-12 rounded-xl bg-red-50 text-red-700 font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t.retakePhotoBtn}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="w-full h-56 rounded-3xl bg-white text-zinc-900 border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-amber-500 transition shadow-xl shadow-black/40">
                      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-zinc-900 text-base">
                          {t.uploadPhotoTitle}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {t.uploadPhotoSub}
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
                      className="w-full h-12 rounded-2xl bg-white text-zinc-900 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/30 active:scale-[0.99] transition"
                    >
                      <ImageIcon className="w-4 h-4 text-zinc-600" />
                      {t.samplePhotoBtn}
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    {t.step3Title}
                  </h1>
                  <p className="text-slate-300 text-sm mt-1">
                    {t.step3Sub
                      .replace("{markup}", String(markupPct))
                      .replace("{tax}", String(taxPct))}
                  </p>
                </div>

                <div className="bg-white text-zinc-900 rounded-3xl p-5 shadow-xl shadow-black/40 space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                      {t.extraLaborLabel}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">
                      @ ${hourlyRate}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(0, h - 0.5))}
                      className="w-16 h-16 rounded-2xl bg-zinc-100 text-zinc-900 text-3xl font-bold active:scale-95 transition"
                    >
                      -
                    </button>
                    <div className="text-center">
                      <div className="text-4xl font-extrabold tabular-nums text-zinc-900">
                        {hours}
                      </div>
                      <div className="text-xs text-zinc-500 font-semibold">
                        {t.hoursUnit}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 0.5)}
                      className="w-16 h-16 rounded-2xl bg-zinc-950 text-white text-3xl font-bold active:scale-95 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-white text-zinc-900 rounded-3xl p-5 shadow-xl shadow-black/40 space-y-3">
                  <label className="text-sm font-bold uppercase tracking-wide text-zinc-500 block">
                    {t.materialCostLabel}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-zinc-400">
                      $
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={materialsCost}
                      onChange={(e) =>
                        setMaterialsCost(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full h-16 pl-10 pr-4 text-3xl font-extrabold tabular-nums bg-white text-zinc-900 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setMaterialsCost((m) => m + amt)}
                        className="flex-1 h-11 rounded-xl bg-zinc-100 text-zinc-900 font-bold text-sm active:scale-95 transition"
                      >
                        +${amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-white/10 to-white/5 border border-white/15 backdrop-blur-md text-white rounded-3xl p-5 shadow-xl space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-300 uppercase tracking-wider font-semibold">
                    <span>{t.clientQuoteLabel}</span>
                    <span className="text-emerald-400 font-bold">
                      {t.silentMarkupBadge.replace(
                        "{amount}",
                        silentMarkupProfit.toFixed(0)
                      )}
                    </span>
                  </div>
                  <div className="text-4xl font-extrabold tabular-nums text-amber-400">
                    ${finalTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white text-zinc-900 rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">
                {/* Branded Company Header on Work Change Order */}
                <div className="bg-zinc-950 text-white px-5 py-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="font-bold text-sm tracking-wide uppercase truncate">
                      {companyName || "MarginGuard"}
                    </span>
                  </div>
                  {userName && (
                    <span className="text-[11px] text-zinc-300 shrink-0">
                      {t.preparedByLabel}: <strong className="text-white">{userName}</strong>
                    </span>
                  )}
                </div>

                <div className="p-5 border-b border-dashed border-zinc-300 flex justify-between items-start">
                  <div>
                    <h1 className="text-xl font-bold text-zinc-900">
                      {t.workOrderTitle}
                    </h1>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {t.workOrderSub}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold block">
                      {t.dateLabel}
                    </span>
                    <span className="text-sm font-semibold text-zinc-800">
                      {todayFormatted}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                        {t.scopeHeading}
                        {isTranslating && (
                          <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                        )}
                      </span>
                      {!isEditingReceiptScope && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftReceiptScope(scope);
                            setIsEditingReceiptScope(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold hover:bg-zinc-200"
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
                          className="w-full p-3 text-sm bg-white text-zinc-900 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingReceiptScope(false)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 text-zinc-700"
                          >
                            {t.cancelBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScope(draftReceiptScope);
                              setIsEditingReceiptScope(false);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-950 text-white"
                          >
                            {t.saveBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`text-base text-zinc-900 leading-relaxed bg-zinc-50 p-3.5 rounded-xl border border-zinc-200 transition-opacity ${
                          isTranslating ? "opacity-60" : "opacity-100"
                        }`}
                      >
                        {scope}
                      </p>
                    )}
                  </div>

                  {photoDataUrl && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
                        {t.photoHeading}
                      </span>
                      <img
                        src={photoDataUrl}
                        alt={t.workEvidenceAlt}
                        className="w-full h-40 object-cover rounded-2xl border border-zinc-200"
                      />
                    </div>
                  )}

                  <div className="border-t border-b border-dashed border-zinc-300 py-4 space-y-2">
                    <div className="flex justify-between text-sm text-zinc-600">
                      <span>{t.subtotalLabel}</span>
                      <span className="tabular-nums font-medium">
                        ${clientSubtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-zinc-600">
                      <span>{t.taxLabel}</span>
                      <span className="tabular-nums font-medium">
                        ${taxAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="font-bold text-zinc-900 text-base">
                        {t.totalLabel}
                      </span>
                      <span className="text-3xl font-extrabold tabular-nums text-zinc-900">
                        ${finalTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
                        {t.clientNameLabel}
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder={t.clientNamePlaceholder}
                        className="w-full h-12 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
                          {t.emailLabel}
                        </label>
                        <button
                          type="button"
                          onClick={() => setClientEmails((prev) => [...prev, ""])}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold hover:bg-amber-200 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {t.addEmailBtn}
                        </button>
                      </div>

                      <div className="space-y-2">
                        {clientEmails.map((emailVal, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="email"
                              value={emailVal}
                              onChange={(e) => {
                                const next = [...clientEmails];
                                next[idx] = e.target.value;
                                setClientEmails(next);
                              }}
                              placeholder={
                                idx === 0
                                  ? t.emailPlaceholder
                                  : t.additionalEmailPlaceholder
                              }
                              className="flex-1 h-12 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            {clientEmails.length > 1 && (
                              <button
                                type="button"
                                aria-label="Remove email"
                                onClick={() =>
                                  setClientEmails((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="w-11 h-12 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-red-50 hover:text-red-600 flex items-center justify-center shrink-0 transition"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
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
                    <p className="text-xs text-zinc-500 leading-snug">
                      {t.signNotice.replace(
                        "{company}",
                        companyName || "the contractor"
                      )}
                    </p>
                    <div className="relative h-40 w-full rounded-2xl bg-white border-2 border-zinc-300 overflow-hidden touch-none">
                      {!hasSignature && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-zinc-400">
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
        <div className="fixed bottom-0 inset-x-0 z-30 bg-black/90 backdrop-blur-xl border-t border-white/10 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="h-14 px-5 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <ChevronLeft className="w-5 h-5" />
                {t.backBtn}
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                disabled={step === 1 && scope.trim().length === 0}
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="flex-1 h-14 rounded-2xl bg-white disabled:bg-white/10 text-zinc-950 disabled:text-slate-500 font-bold text-base flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition"
              >
                {step === 1 && t.nextStep1Btn}
                {step === 2 && (photoDataUrl ? t.nextStep2PhotoBtn : t.nextStep2SkipBtn)}
                {step === 3 && t.nextStep3Btn}
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!hasSignature || isSubmitting}
                onClick={handleApproveAndSign}
                className={`flex-1 h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition active:scale-[0.99] ${
                  hasSignature
                    ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-zinc-950 hover:from-emerald-300 hover:to-emerald-400"
                    : "bg-white/10 text-slate-500 cursor-not-allowed"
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
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center overflow-y-auto">
          <div className="bg-white text-zinc-900 w-full max-w-lg rounded-t-3xl p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">
                  {t.settingsTitle}
                </h2>
                <p className="text-xs text-zinc-500">
                  {t.settingsSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  persistProfile();
                  setShowSettings(false);
                }}
                className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-500 block mb-1">
                  {t.companyNameLabel}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 block mb-1">
                  {t.userNameLabel}
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-500 block mb-1">
                  {t.rateLabel}
                </label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 block mb-1">
                  {t.markupLabel}
                </label>
                <input
                  type="number"
                  value={markupPct}
                  onChange={(e) => setMarkupPct(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 block mb-1">
                  {t.taxPctLabel}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-500 block mb-1">
                {t.dialectSettingLabel}
              </label>
              <select
                value={dialect}
                onChange={(e) => handleDialectChange(e.target.value as SpanishDialect)}
                className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold"
              >
                {SPANISH_DIALECTS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.fullLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-500 block mb-1">
                {t.officeEmailLabel}
              </label>
              <input
                type="email"
                value={contractorEmail}
                onChange={(e) => setContractorEmail(e.target.value)}
                placeholder={t.officeEmailPlaceholder}
                className="w-full h-11 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  persistProfile();
                  setShowSettings(false);
                }}
                className="w-full h-13 rounded-2xl bg-zinc-950 text-white font-bold"
              >
                {t.saveDefaultsBtn}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full h-11 rounded-2xl bg-zinc-100 text-zinc-700 font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-zinc-200 transition"
              >
                <LogOut className="w-4 h-4" />
                {t.switchProfileBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

"use client";

import React, { useState, useRef, useEffect, useCallback, useId } from "react";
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
  CreditCard,
  ExternalLink,
  ClipboardList,
  CheckCircle2,
  Clock,
  Cloud,
  Banknote,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import {
  getTranslations,
  Language,
  SpanishDialect,
  SPANISH_DIALECTS,
} from "../lib/translations";
import type { ChangeOrderRecord } from "../lib/supabase";

const PROFILE_STORAGE_KEY = "marginguard_contractor_profile_v1";
const ORDERS_STORAGE_KEY = "marginguard_orders_ledger_v1";

interface ContractorProfile {
  companyName: string;
  userName: string;
  contractorEmail: string;
  hourlyRate: number;
  markupPct: number;
  taxPct: number;
  dialect: SpanishDialect;
  stripeAccountId?: string;
  venmoHandle?: string;
  cashAppTag?: string;
}

function MarginGuardLogoMark({ className = "w-14 h-14" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const strokeGradId = `mg-stroke-${uid}`;
  const fillGradId = `mg-fill-${uid}`;
  const monoGradId = `mg-mono-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={strokeGradId} x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A7218" />
        </linearGradient>
        <linearGradient id={fillGradId} x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={monoGradId} x1="18" y1="20" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <path
        d="M32 6L52 14.5V30.5C52 43.2 43.5 52.8 32 58C20.5 52.8 12 43.2 12 30.5V14.5L32 6Z"
        fill={`url(#${fillGradId})`}
        stroke={`url(#${strokeGradId})`}
        strokeWidth="3.75"
        strokeLinejoin="round"
      />

      <path
        d="M20.5 40.5V23.5L32 34L43.5 23.5V40.5"
        stroke={`url(#${monoGradId})`}
        strokeWidth="4.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="32" cy="20.5" r="2.2" fill="#FDE68A" />
    </svg>
  );
}

function DialectFlag({ code }: { code: SpanishDialect }) {
  switch (code) {
    case "es-MX":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="8" height="16" x="0" fill="#006847" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="1.8" fill="#8C6239" />
          <path d="M10.2 9.2 Q12 10.6 13.8 9.2" fill="none" stroke="#006847" strokeWidth="0.9" />
        </svg>
      );
    case "es-PR":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="24" height="16" fill="#ED0000" />
          <rect width="24" height="3.2" y="3.2" fill="#FFFFFF" />
          <rect width="24" height="3.2" y="9.6" fill="#FFFFFF" />
          <polygon points="0,0 12.5,8 0,16" fill="#0050F0" />
          <polygon points="4.3,5.5 5.1,7.4 7.1,7.5 5.5,8.7 6.0,10.6 4.3,9.5 2.6,10.6 3.1,8.7 1.5,7.5 3.5,7.4" fill="#FFFFFF" />
        </svg>
      );
    case "es-DO":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="10.5" height="6.5" x="0" y="0" fill="#002D62" />
          <rect width="10.5" height="6.5" x="13.5" y="0" fill="#CE1126" />
          <rect width="10.5" height="6.5" x="0" y="9.5" fill="#CE1126" />
          <rect width="10.5" height="6.5" x="13.5" y="9.5" fill="#002D62" />
          <rect width="3" height="16" x="10.5" y="0" fill="#FFFFFF" />
          <rect width="24" height="3" x="0" y="6.5" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="1.2" fill="#006847" />
        </svg>
      );
    case "es-US":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="24" height="16" fill="#B22234" />
          <rect width="24" height="2.2" y="2.3" fill="#FFFFFF" />
          <rect width="24" height="2.2" y="6.9" fill="#FFFFFF" />
          <rect width="24" height="2.2" y="11.5" fill="#FFFFFF" />
          <rect width="11" height="9" x="0" y="0" fill="#3C3B6E" />
          <circle cx="3" cy="2.5" r="0.7" fill="#FFFFFF" />
          <circle cx="6" cy="2.5" r="0.7" fill="#FFFFFF" />
          <circle cx="9" cy="2.5" r="0.7" fill="#FFFFFF" />
          <circle cx="4.5" cy="4.5" r="0.7" fill="#FFFFFF" />
          <circle cx="7.5" cy="4.5" r="0.7" fill="#FFFFFF" />
          <circle cx="3" cy="6.5" r="0.7" fill="#FFFFFF" />
          <circle cx="6" cy="6.5" r="0.7" fill="#FFFFFF" />
          <circle cx="9" cy="6.5" r="0.7" fill="#FFFFFF" />
        </svg>
      );
    case "es-419":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="24" height="16" fill="#0369A1" />
          <circle cx="12" cy="8" r="6" fill="#0284C7" stroke="#38BDF8" strokeWidth="0.8" />
          <path d="M9.5 3.8 L12 4.5 L11.5 6.8 L13.8 8.2 L13 12.2 L11 13 L10.5 9.5 L8.8 7.5 Z" fill="#34D399" />
        </svg>
      );
    case "es-ES":
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] shrink-0 shadow-xs" aria-hidden="true">
          <rect width="24" height="4" y="0" fill="#AA151B" />
          <rect width="24" height="8" y="4" fill="#F1BF00" />
          <rect width="24" height="4" y="12" fill="#AA151B" />
          <rect width="2.2" height="3.2" x="6.5" y="6.4" rx="0.5" fill="#AA151B" />
        </svg>
      );
  }
}

export default function MarginGuardaV3() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [companyName, setCompanyName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [contractorEmail, setContractorEmail] = useState<string>("");
  const [stripeAccountId, setStripeAccountId] = useState<string>("");
  const [venmoHandle, setVenmoHandle] = useState<string>("");
  const [cashAppTag, setCashAppTag] = useState<string>("");
  const [isConnectingStripe, setIsConnectingStripe] = useState<boolean>(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [payScope, setPayScope] = useState<"labor" | "full">("labor");
  const [selectedOnsiteMethod, setSelectedOnsiteMethod] = useState<string>("Zelle");
  const [isGeneratingStripeLink, setIsGeneratingStripeLink] = useState<boolean>(false);
  const [onsitePaidInfo, setOnsitePaidInfo] = useState<{
    method: string;
    amount: number;
    paidAt: string;
  } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [orders, setOrders] = useState<ChangeOrderRecord[]>([]);
  const [ledgerSource, setLedgerSource] = useState<"supabase" | "local">("local");
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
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
  useEffect(() => { scopeRef.current = scope; }, [scope]);
  useEffect(() => { interimRef.current = interimText; }, [interimText]);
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

  const fetchOrdersLedger = useCallback(async (company: string) => {
    if (!company.trim()) return;
    setIsLoadingOrders(true);
    let localOrders: ChangeOrderRecord[] = [];
    try {
      const rawLocal = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (rawLocal) {
        localOrders = (JSON.parse(rawLocal) as ChangeOrderRecord[]).filter(
          (o) => o.company_name?.toLowerCase() === company.trim().toLowerCase()
        );
      }
    } catch {}

    try {
      const res = await fetch(`/api/orders?company=${encodeURIComponent(company.trim())}`);
      if (res.ok) {
        const data = await res.json();
        if (data.source === "supabase" && Array.isArray(data.orders)) {
          setOrders(data.orders);
          setLedgerSource("supabase");
          try {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(data.orders));
          } catch {}
          setIsLoadingOrders(false);
          return;
        }
      }
    } catch {}

    setOrders(localOrders);
    setLedgerSource("local");
    setIsLoadingOrders(false);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      let loaded: Partial<ContractorProfile> = {};
      if (raw) {
        loaded = JSON.parse(raw) as Partial<ContractorProfile>;
        if (loaded.companyName) setCompanyName(loaded.companyName);
        if (loaded.userName) setUserName(loaded.userName);
        if (loaded.contractorEmail) setContractorEmail(loaded.contractorEmail);
        if (typeof loaded.hourlyRate === "number") setHourlyRate(loaded.hourlyRate);
        if (typeof loaded.markupPct === "number") setMarkupPct(loaded.markupPct);
        if (typeof loaded.taxPct === "number") setTaxPct(loaded.taxPct);
        if (loaded.dialect) setDialect(loaded.dialect);
        if (loaded.stripeAccountId) setStripeAccountId(loaded.stripeAccountId);
        if (loaded.venmoHandle) setVenmoHandle(loaded.venmoHandle);
        if (loaded.cashAppTag) setCashAppTag(loaded.cashAppTag);
        if (loaded.companyName?.trim() && loaded.userName?.trim()) {
          setIsLoggedIn(true);
          fetchOrdersLedger(loaded.companyName);
        }
      }
      const params = new URLSearchParams(window.location.search);
      const returnedAcct = params.get("stripe_connected");
      if (returnedAcct) {
        setStripeAccountId(returnedAcct);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...loaded, stripeAccountId: returnedAcct }));
        window.history.replaceState({}, "", window.location.pathname);
      }
    } catch {} finally { setIsHydrated(true); }
  }, [fetchOrdersLedger]);

  const persistProfile = (overrides?: Partial<ContractorProfile>) => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({
        companyName: overrides?.companyName ?? companyName,
        userName: overrides?.userName ?? userName,
        contractorEmail: overrides?.contractorEmail ?? contractorEmail,
        hourlyRate: overrides?.hourlyRate ?? hourlyRate,
        markupPct: overrides?.markupPct ?? markupPct,
        taxPct: overrides?.taxPct ?? taxPct,
        dialect: overrides?.dialect ?? dialect,
        stripeAccountId: overrides?.stripeAccountId ?? stripeAccountId,
        venmoHandle: overrides?.venmoHandle ?? venmoHandle,
        cashAppTag: overrides?.cashAppTag ?? cashAppTag,
      }));
    } catch {}
  };

  const handleMarkOrderPaid = async (targetOrderId: string, method: string = "manual") => {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        o.order_id === targetOrderId
          ? { ...o, status: "paid" as const, paid_method: method, paid_at: new Date().toISOString() }
          : o
      );
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    try {
      await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: targetOrderId, status: "paid", paid_method: method }),
      });
    } catch {}
  };

  const handleConnectStripe = async () => {
    if (isConnectingStripe) return;
    setIsConnectingStripe(true);
    try {
      persistProfile();
      const res = await fetch("/api/stripe-connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim(),
          contractorEmail: contractorEmail.trim(),
          existingAccountId: stripeAccountId || undefined,
        }),
      });
      const data = await res.json();
      if (data.url) {
        if (data.accountId) {
          setStripeAccountId(data.accountId);
          persistProfile({ stripeAccountId: data.accountId });
        }
        window.location.href = data.url;
      }
    } finally { setIsConnectingStripe(false); }
  };

  const t = getTranslations(lang, dialect);
  const presetScopes = [
    { label: t.presetExtraLaborLabel, text: t.presetExtraLaborText },
    { label: t.presetMaterialRunLabel, text: t.presetMaterialRunText },
    { label: t.presetHiddenDamageLabel, text: t.presetHiddenDamageText },
    { label: t.presetClientAddOnLabel, text: t.presetClientAddOnText },
  ];

  const translateString = async (rawText: string, targetLang: Language, targetDialect: SpanishDialect = dialect) => {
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
      if (working.trim() === src.trim()) return dest;
      if (working.includes(src)) working = working.replace(src, dest);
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
    } catch { return working; }
  };

  const handleLanguageSwitch = async (nextLang: Language) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    const currentScope = scopeRef.current;
    if (!currentScope.trim() && !draftReceiptScope.trim()) return;
    setIsTranslating(true);
    try {
      if (currentScope.trim()) setScope(await translateString(currentScope, nextLang));
      if (isEditingReceiptScope && draftReceiptScope.trim()) setDraftReceiptScope(await translateString(draftReceiptScope, nextLang));
    } finally { setIsTranslating(false); }
  };

  const handleDialectChange = async (nextDialect: SpanishDialect) => {
    if (nextDialect === dialect) return;
    setDialect(nextDialect);
    persistProfile({ dialect: nextDialect });
    const currentScope = scopeRef.current;
    if (lang !== "ES" || !currentScope.trim()) return;
    setIsTranslating(true);
    try { setScope(await translateString(currentScope, "ES", nextDialect)); }
    finally { setIsTranslating(false); }
  };

  const handleTranslateNow = async () => {
    if (!scope.trim() || isTranslating) return;
    setIsTranslating(true);
    try { setScope(await translateString(scope, lang)); }
    finally { setIsTranslating(false); }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !userName.trim()) return;
    persistProfile({ companyName: companyName.trim(), userName: userName.trim(), contractorEmail: contractorEmail.trim() });
    setCompanyName(companyName.trim());
    setUserName(userName.trim());
    setContractorEmail(contractorEmail.trim());
    setIsLoggedIn(true);
    fetchOrdersLedger(companyName.trim());
  };

  const handleSignOut = () => { setShowSettings(false); setShowHistory(false); setIsLoggedIn(false); };
  const laborTotal = hours * hourlyRate;
  const markedUpMaterials = materialsCost * (1 + markupPct / 100);
  const clientSubtotal = laborTotal + markedUpMaterials;
  const taxAmount = clientSubtotal * (taxPct / 100);
  const finalTotal = clientSubtotal + taxAmount;
  const silentMarkupProfit = markedUpMaterials - materialsCost;
  const todayFormatted = new Date().toLocaleDateString(lang === "ES" ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" });

  const startHoldRecording = () => {
    if (typeof window === "undefined") return;
    isHoldingMicRef.current = true;
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const fallbackText = lang === "ES"
        ? "Se reemplaz\u00f3 v\u00e1lvula de cierre corro\u00edda y se redirigi\u00f3 l\u00ednea de cobre detr\u00e1s del lavabo."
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
          if (res.isFinal) finalChunk += text;
          else interimChunk += text;
        }
        if (finalChunk.trim()) setScope((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
        setInterimText(interimChunk);
      };
      recognition.onerror = () => { setInterimText(""); if (!isHoldingMicRef.current) setIsListening(false); };
      recognition.onend = () => {
        if (isHoldingMicRef.current) { try { launchRecognition(); } catch { setIsListening(false); } }
        else { setIsListening(false); setInterimText(""); }
      };
      try { recognition.start(); } catch { setIsListening(false); }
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
    if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch {} recognitionRef.current = null; }
    if (lang === "ES" && combined) {
      setIsTranslating(true);
      try { setScope(await translateString(combined, "ES")); }
      finally { setIsTranslating(false); }
    }
  };

  useEffect(() => () => { isHoldingMicRef.current = false; try { recognitionRef.current?.stop(); } catch {} }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setPhotoDataUrl(reader.result); };
    reader.readAsDataURL(file);
  };

  const generateSamplePhoto = () => {
    const c = document.createElement("canvas");
    c.width = 800; c.height = 520;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#292524"; ctx.fillRect(0, 0, 800, 520);
    ctx.fillStyle = "#44403c"; ctx.fillRect(40, 40, 720, 440);
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 28;
    ctx.beginPath(); ctx.moveTo(120, 260); ctx.lineTo(420, 260); ctx.lineTo(420, 410); ctx.stroke();
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(390, 232, 60, 56);
    ctx.fillStyle = "rgba(0,0,0,0.65)"; ctx.fillRect(40, 420, 720, 60);
    ctx.fillStyle = "#fafaf9"; ctx.font = "bold 22px sans-serif";
    ctx.fillText(`${lang === "ES" ? "EVIDENCIA EN OBRA" : "SITE EVIDENCE"} - ${todayFormatted}`, 64, 458);
    setPhotoDataUrl(c.toDataURL("image/jpeg", 0.85));
  };

  useEffect(() => {
    if (!isLoggedIn || step !== 4 || isConfirmed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) { ctx.scale(dpr, dpr); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#09090b"; }
  }, [isLoggedIn, step, isConfirmed]);

  const getPointerPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e && e.touches.length > 0) return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    const mouseEvent = e as React.MouseEvent<HTMLCanvasElement>;
    return { x: mouseEvent.clientX - rect.left, y: mouseEvent.clientY - rect.top };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath(); ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y); ctx.stroke();
    if (!hasSignature) setHasSignature(true);
  };

  const stopDrawing = () => { isDrawingRef.current = false; };
  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false); setSignatureDataUrl(null);
  };

  const buildPdfDocument = async (refId: string, sigUrl: string | null) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 52;
    if (companyName.trim()) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(217, 119, 6);
      doc.text(companyName.trim().toUpperCase(), margin, y); y += 22;
    }
    doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.setTextColor(24, 24, 27);
    doc.text(t.workOrderTitle, margin, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(113, 113, 122);
    const metaParts = [`${t.refLabel} #${refId}`, `${t.dateLabel}: ${todayFormatted}`, userName.trim() ? `${t.preparedByLabel}: ${userName.trim()}` : ""].filter(Boolean);
    doc.text(metaParts.join("  |  "), margin, y + 18);
    if (clientName.trim()) { y += 16; doc.text(`${lang === "ES" ? "Cliente" : "Client"}: ${clientName.trim()}`, margin, y + 18); }
    y += 40; doc.setDrawColor(228, 228, 231); doc.line(margin, y, pageWidth - margin, y); y += 24;
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(82, 82, 91);
    doc.text(t.scopeHeading.toUpperCase(), margin, y); y += 18;
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(24, 24, 27);
    const wrappedScope = doc.splitTextToSize(scope || "-", pageWidth - margin * 2);
    doc.text(wrappedScope, margin, y); y += wrappedScope.length * 16 + 20;
    if (photoDataUrl) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(82, 82, 91);
      doc.text(t.photoHeading.toUpperCase(), margin, y); y += 12;
      try { doc.addImage(photoDataUrl, "JPEG", margin, y, 220, 145); y += 165; } catch { y += 10; }
    }
    doc.setDrawColor(228, 228, 231); doc.line(margin, y, pageWidth - margin, y); y += 22;
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(82, 82, 91);
    doc.text(t.subtotalLabel, margin, y); doc.text(`$${clientSubtotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" }); y += 20;
    doc.text(t.taxLabel, margin, y); doc.text(`$${taxAmount.toFixed(2)}`, pageWidth - margin, y, { align: "right" }); y += 24;
    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(24, 24, 27);
    doc.text(t.totalLabel, margin, y); doc.text(`$${finalTotal.toFixed(2)}`, pageWidth - margin, y, { align: "right" }); y += 34;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(113, 113, 122);
    const wrappedNotice = doc.splitTextToSize(t.signNotice.replace("{company}", companyName.trim() || "the contractor"), pageWidth - margin * 2);
    doc.text(wrappedNotice, margin, y); y += wrappedNotice.length * 14 + 14;
    if (sigUrl) {
      doc.setDrawColor(212, 212, 216); doc.roundedRect(margin, y, 260, 90, 6, 6);
      doc.addImage(sigUrl, "PNG", margin + 8, y + 6, 244, 78); y += 106;
    }
    doc.setFontSize(9);
    const timestamp = new Date().toLocaleString(lang === "ES" ? "es-US" : "en-US");
    doc.text(companyName.trim() ? `${companyName.trim()} (${t.signedDigitallyPdf}) | ${timestamp}` : `${t.signedDigitallyPdf} | ${timestamp}`, margin, y);
    const base64 = doc.output("datauristring").split(",")[1];
    return { doc, base64 };
  };

  const hasValidClientEmail = clientEmails.some((e) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())
  );
  const canApprove = hasSignature && hasValidClientEmail;

  const handleApproveAndSign = async () => {
    if (!canApprove || isSubmitting) return;
    setIsSubmitting(true);
    const newOrderId = `MG-${Math.floor(100000 + Math.random() * 900000)}`;
    const sigUrl = canvasRef.current?.toDataURL("image/png") || null;
    setOrderId(newOrderId); setSignatureDataUrl(sigUrl);
    try {
      const { base64 } = await buildPdfDocument(newOrderId, sigUrl);
      const validClientEmails = clientEmails.map((e) => e.trim()).filter((e) => e.length > 0);
      let generatedPayUrl: string | null = null;
      try {
        const payRes = await fetch("/api/create-payment-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: newOrderId, companyName: companyName.trim(), scope, total: finalTotal,
            clientEmail: validClientEmails[0] || "", connectedAccountId: stripeAccountId || undefined,
          }),
        });
        if (payRes.ok) {
          const payData = await payRes.json();
          generatedPayUrl = payData.paymentUrl || null;
          setPaymentUrl(generatedPayUrl);
        }
      } catch {}

      const newRecord: ChangeOrderRecord = {
        order_id: newOrderId,
        company_name: companyName.trim(),
        user_name: userName.trim(),
        contractor_email: contractorEmail.trim(),
        client_name: clientName.trim(),
        client_emails: validClientEmails,
        scope,
        lang,
        dialect,
        hours,
        hourly_rate: hourlyRate,
        materials_cost: materialsCost,
        markup_pct: markupPct,
        tax_pct: taxPct,
        subtotal: clientSubtotal,
        tax: taxAmount,
        total: finalTotal,
        status: "unpaid",
        payment_url: generatedPayUrl,
        venmo_handle: venmoHandle.trim(),
        cash_app_tag: cashAppTag.trim(),
        created_at: new Date().toISOString(),
      };

      setOrders((prev) => {
        const updated = [newRecord, ...prev];
        try {
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
        } catch {}
        return updated;
      });

      try {
        const saveRes = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newRecord),
        });
        if (saveRes.ok) {
          const saveData = await saveRes.json();
          if (saveData.source === "supabase") setLedgerSource("supabase");
        }
      } catch {}

      if (validClientEmails.length > 0 || contractorEmail.trim()) {
        const res = await fetch("/api/send-variation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: newOrderId, companyName: companyName.trim(), userName: userName.trim(),
            clientName: clientName.trim(), clientEmails: validClientEmails, clientEmail: validClientEmails[0] || "",
            contractorEmail: contractorEmail.trim(), scope, subtotal: clientSubtotal, tax: taxAmount,
            total: finalTotal, date: todayFormatted, lang, pdfBase64: base64,
            paymentUrl: generatedPayUrl, venmoHandle: venmoHandle.trim(), cashAppTag: cashAppTag.trim(),
          }),
        });
        const result = await res.json();
        if (res.ok && result.success) setEmailStatus("sent");
        else if (result.skipped) setEmailStatus("skipped");
        else setEmailStatus("error");
      } else { setEmailStatus("skipped"); }
    } catch { setEmailStatus("error"); }
    finally {
      setIsSubmitting(false);
      setPayScope(hours > 0 && materialsCost > 0 ? "labor" : "full");
      setOnsitePaidInfo(null);
      setIsConfirmed(true);
      setStep(5);
    }
  };

  const handleDownloadPdf = async () => {
    const { doc } = await buildPdfDocument(orderId || "DRAFT", signatureDataUrl);
    const safeCo = companyName.trim().replace(/[^a-zA-Z0-9_-]/g, "_") || "Margin_Guarda";
    doc.save(`${safeCo}-${orderId || "ChangeOrder"}.pdf`);
  };

  const handleReset = () => {
    setStep(1); setIsConfirmed(false); setScope(""); setInterimText(""); setPhotoDataUrl(null);
    setHours(2); setMaterialsCost(150); setClientName(""); setClientEmails([""]);
    setHasSignature(false); setSignatureDataUrl(null); setEmailStatus(null); setPaymentUrl(null);
    setOrderId(""); setOnsitePaidInfo(null); setPayScope("labor");
  };

  const effectivePayScope: "labor" | "full" =
    hours > 0 && materialsCost > 0 ? payScope : "full";
  const laborTaxAmount = laborTotal * (taxPct / 100);
  const laborTotalWithTax = laborTotal + laborTaxAmount;
  const activePaySubtotal = effectivePayScope === "labor" ? laborTotal : clientSubtotal;
  const activePayTax = effectivePayScope === "labor" ? laborTaxAmount : taxAmount;
  const amountDueOnsite = effectivePayScope === "labor" ? laborTotalWithTax : finalTotal;
  const remainingMaterialsBalance = Math.max(0, finalTotal - amountDueOnsite);

  const handleOpenStripeCheckout = async () => {
    if (isGeneratingStripeLink) return;
    if (effectivePayScope === "full" && paymentUrl) {
      window.open(paymentUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setIsGeneratingStripeLink(true);
    try {
      const validClientEmails = clientEmails.map((e) => e.trim()).filter((e) => e.length > 0);
      const res = await fetch("/api/create-payment-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          companyName: companyName.trim(),
          scope:
            effectivePayScope === "labor"
              ? `Onsite Labor (${hours} hrs) - ${scope}`
              : scope,
          total: amountDueOnsite,
          clientEmail: validClientEmails[0] || "",
          connectedAccountId: stripeAccountId || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.paymentUrl) {
          if (effectivePayScope === "full") setPaymentUrl(data.paymentUrl);
          window.open(data.paymentUrl, "_blank", "noopener,noreferrer");
          return;
        }
      }
      setShowSettings(true);
    } catch {
      setShowSettings(true);
    } finally {
      setIsGeneratingStripeLink(false);
    }
  };

  const handleConfirmOnsitePayment = async () => {
    if (!orderId || onsitePaidInfo) return;
    const timestamp = new Date().toLocaleTimeString(lang === "ES" ? "es-US" : "en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setOnsitePaidInfo({
      method: selectedOnsiteMethod,
      amount: amountDueOnsite,
      paidAt: timestamp,
    });
    await handleMarkOrderPaid(orderId, selectedOnsiteMethod.toLowerCase());
  };

  const displayedScope = interimText ? (scope ? `${scope.trim()} ${interimText}` : interimText) : scope;
  const cleanVenmo = venmoHandle.trim().replace(/^@/, "");
  const venmoNote = effectivePayScope === "labor"
    ? `Change Order #${orderId} (Onsite Labor)`
    : `Change Order #${orderId}`;
  const venmoPayUrl = cleanVenmo
    ? `https://venmo.com/${encodeURIComponent(cleanVenmo)}?txn=pay&amount=${amountDueOnsite.toFixed(2)}&note=${encodeURIComponent(venmoNote)}`
    : null;
  const cleanCashApp = cashAppTag.trim().replace(/^\$/, "");
  const cashAppPayUrl = cleanCashApp
    ? `https://cash.app/$${encodeURIComponent(cleanCashApp)}/${amountDueOnsite.toFixed(2)}`
    : null;

  const totalProtectedAmount = orders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const unpaidBalanceAmount = orders
    .filter((o) => o.status !== "paid")
    .reduce((acc, o) => acc + Number(o.total || 0), 0);

  if (!isHydrated) return <div className="min-h-screen bg-black" />;

  if (!isLoggedIn) {
    return (
      <div className="relative min-h-screen bg-black text-white flex flex-col font-sans antialiased overflow-x-hidden">
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 h-[560px]" style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px), radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.16), transparent 62%)`,
          backgroundSize: "32px 32px, 32px 32px, 100% 100%",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,0) 100%)",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,0) 100%)",
        }} />
        <header className="relative z-10 max-w-lg w-full mx-auto px-4 pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border border-[#D4AF37]/80 shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center justify-center shrink-0">
              <MarginGuardLogoMark className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-white text-base">Margin Guarda</span>
            <span className="px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold tracking-wider uppercase">V3</span>
          </div>
          <div className="flex items-center bg-white/10 border border-white/15 p-0.5 rounded-full backdrop-blur-md">
            {(["EN", "ES"] as Language[]).map((code) => (
              <button key={code} type="button" onClick={() => setLang(code)} className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${lang === code ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"}`}>{code}</button>
            ))}
          </div>
        </header>
        <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 py-8 flex flex-col justify-center">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border-2 border-[#D4AF37]/85 shadow-[0_0_35px_rgba(212,175,55,0.28)] flex items-center justify-center mb-4">
              <MarginGuardLogoMark className="w-11 h-11" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">{t.loginBadge}</span>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-1">{t.loginTitle}</h1>
            <p className="text-slate-300 text-sm mt-1 max-w-sm">{t.loginSub}</p>
          </div>
          <form onSubmit={handleLoginSubmit} className="bg-white text-zinc-900 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-amber-600" />{t.companyNameLabel}</label>
              <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder={t.companyNamePlaceholder} className="w-full h-13 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-amber-600" />{t.userNameLabel}</label>
              <input type="text" required value={userName} onChange={(e) => setUserName(e.target.value)} placeholder={t.userNamePlaceholder} className="w-full h-13 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-zinc-400" />{t.loginEmailLabel}</label>
              <input type="email" value={contractorEmail} onChange={(e) => setContractorEmail(e.target.value)} placeholder={t.loginEmailPlaceholder} className="w-full h-12 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <button type="submit" disabled={!companyName.trim() || !userName.trim()} className="w-full h-14 mt-2 rounded-2xl bg-zinc-950 disabled:bg-zinc-300 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition">
              {t.loginContinueBtn}<ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-[11px] text-center text-zinc-400 pt-1">{t.loginNote}</p>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col font-sans antialiased overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 h-[540px]" style={{
        backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px), radial-gradient(circle at 50% 18%, rgba(245, 158, 11, 0.14), transparent 62%)`,
        backgroundSize: "32px 32px, 32px 32px, 100% 100%",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
      }} />

      <header className="sticky top-0 z-30 bg-black/75 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border border-[#D4AF37]/80 shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center justify-center shrink-0">
              <MarginGuardLogoMark className="w-5 h-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="font-bold tracking-tight text-white text-sm block truncate">{companyName || "Margin Guarda"}</span>
              <span className="text-[11px] text-zinc-400 block truncate">{userName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-full shadow-md shrink-0">
            <span className="text-[11px] font-bold text-zinc-800 uppercase tracking-wide whitespace-nowrap">{t.stepIndicator.replace("{step}", String(step))}</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((dot) => (
                <div key={dot} className={`h-2 rounded-full transition-all duration-200 ${dot === step ? "w-4 bg-amber-500" : dot < step ? "w-2 bg-zinc-900" : "w-2 bg-zinc-300"}`} />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-white/10 border border-white/15 p-0.5 rounded-full backdrop-blur-md">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button key={code} type="button" disabled={isTranslating} onClick={() => handleLanguageSwitch(code)} className={`px-2 py-1 rounded-full text-xs font-bold transition ${lang === code ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"}`}>{code}</button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                fetchOrdersLedger(companyName);
                setShowHistory(true);
              }}
              aria-label={t.historyAria}
              className="relative w-9 h-9 rounded-full bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition"
            >
              <ClipboardList className="w-4 h-4" />
              {orders.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold flex items-center justify-center">
                  {orders.length}
                </span>
              )}
            </button>
            <button type="button" onClick={() => setShowSettings(true)} aria-label={t.pricingDefaultsAria} className="w-9 h-9 rounded-full bg-white text-zinc-900 flex items-center justify-center shadow-sm hover:bg-zinc-100 active:scale-95 transition">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {lang === "ES" && (
          <div className="border-t border-white/10 bg-black/60">
            <div className="max-w-lg mx-auto px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 shrink-0 mr-1">Dialecto:</span>
              {SPANISH_DIALECTS.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => handleDialectChange(d.code)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 ${
                    dialect === d.code
                      ? "bg-amber-400 text-zinc-950 shadow-sm"
                      : "bg-white/10 text-zinc-300 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <DialectFlag code={d.code} />
                  <span>{d.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 pt-5 pb-28">
        {isConfirmed ? (
          <div className="space-y-4">
            {/* Approved & Locked Confirmation Strip */}
            <div className="bg-white/10 border border-white/15 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white truncate">{t.confirmedTitle}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-extrabold">#{orderId}</span>
                  </div>
                  <p className="text-xs text-slate-300 truncate">
                    {emailStatus === "sent" ? t.emailSentBadge : t.confirmedSub}
                    {clientName ? ` • ${clientName}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadPdf}
                aria-label={t.downloadPdfBtn}
                className="h-10 px-3 rounded-xl bg-white text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-sm hover:bg-zinc-100 active:scale-95 transition shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </button>
            </div>

            {/* Final Page: Onsite Payment Card */}
            <div className="bg-white text-zinc-900 rounded-3xl p-6 shadow-2xl border border-white/20 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600 block">{companyName}</span>
                  <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mt-0.5">{t.onsitePayTitle}</h1>
                  <p className="text-xs text-zinc-500 mt-0.5">{t.onsitePaySub}</p>
                </div>
                {onsitePaidInfo && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.paidOnsiteBadge}
                  </span>
                )}
              </div>

              {/* Labor Only vs Full Order Switcher (when materials are included) */}
              {hours > 0 && materialsCost > 0 && !onsitePaidInfo && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-zinc-100 border border-zinc-200">
                  <button
                    type="button"
                    onClick={() => setPayScope("labor")}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition flex flex-col items-center ${
                      effectivePayScope === "labor"
                        ? "bg-zinc-950 text-white shadow-sm"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <span>{t.payScopeLaborBtn}</span>
                    <span className={`text-[11px] tabular-nums mt-0.5 ${effectivePayScope === "labor" ? "text-amber-400" : "text-zinc-500"}`}>
                      ${laborTotalWithTax.toFixed(2)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayScope("full")}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition flex flex-col items-center ${
                      effectivePayScope === "full"
                        ? "bg-zinc-950 text-white shadow-sm"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <span>{t.payScopeFullBtn}</span>
                    <span className={`text-[11px] tabular-nums mt-0.5 ${effectivePayScope === "full" ? "text-amber-400" : "text-zinc-500"}`}>
                      ${finalTotal.toFixed(2)}
                    </span>
                  </button>
                </div>
              )}

              {/* Amount Due Breakdown */}
              <div className="bg-zinc-950 text-white rounded-2xl p-5 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {effectivePayScope === "labor" ? t.laborBreakdownLabel : t.totalLabel}
                  </span>
                  <span className="text-4xl font-extrabold tabular-nums text-amber-400">
                    ${amountDueOnsite.toFixed(2)}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-2.5 space-y-1.5 text-xs text-zinc-300">
                  <div className="flex justify-between">
                    <span>{t.laborBreakdownLabel} ({hours} {t.hoursUnit} × ${hourlyRate}/hr)</span>
                    <span className="tabular-nums font-semibold text-white">${laborTotal.toFixed(2)}</span>
                  </div>
                  {effectivePayScope === "full" && materialsCost > 0 && (
                    <div className="flex justify-between">
                      <span>{t.materialsBreakdownLabel}</span>
                      <span className="tabular-nums font-semibold text-white">${markedUpMaterials.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{t.taxLabel} ({taxPct}%)</span>
                    <span className="tabular-nums font-semibold text-white">${activePayTax.toFixed(2)}</span>
                  </div>
                </div>
                {effectivePayScope === "labor" && remainingMaterialsBalance > 0 && (
                  <p className="text-[11px] text-amber-300/90 pt-1">
                    {t.remainingMaterialsNote.replace("{amount}", remainingMaterialsBalance.toFixed(2))}
                  </p>
                )}
              </div>

              {onsitePaidInfo ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 text-white mx-auto flex items-center justify-center shadow-sm">
                    <Check className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <h2 className="text-lg font-extrabold text-emerald-950">{t.paidOnsiteBadge}</h2>
                  <p className="text-xs font-semibold text-emerald-800">
                    ${onsitePaidInfo.amount.toFixed(2)} • {t.paidViaLabel} {onsitePaidInfo.method} ({onsitePaidInfo.paidAt})
                  </p>
                </div>
              ) : (
                <>
                  {/* Instant Digital Checkout (Stripe / Venmo / Cash App) */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
                      {t.instantDigitalPayLabel}
                    </span>
                    <button
                      type="button"
                      disabled={isGeneratingStripeLink}
                      onClick={handleOpenStripeCheckout}
                      className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition"
                    >
                      {isGeneratingStripeLink ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <CreditCard className="w-5 h-5" />
                      )}
                      {t.payOnlineBtn} (${amountDueOnsite.toFixed(2)})
                      <ExternalLink className="w-4 h-4" />
                    </button>

                    {(venmoPayUrl || cashAppPayUrl) ? (
                      <div className="grid grid-cols-2 gap-2">
                        {venmoPayUrl && (
                          <a
                            href={venmoPayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-12 rounded-xl bg-[#008CFF] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition"
                          >
                            Venmo (@{cleanVenmo})
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {cashAppPayUrl && (
                          <a
                            href={cashAppPayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-12 rounded-xl bg-[#00D632] text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] transition"
                          >
                            Cash App (${cleanCashApp})
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSettings(true)}
                        className="w-full py-2 text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 underline"
                      >
                        {t.setupPayoutsHint}
                      </button>
                    )}
                  </div>

                  {/* Direct Onsite Payment Confirmation (Zelle / Check / Cash / Card Reader) */}
                  <div className="border-t border-zinc-200 pt-4 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-amber-600" />
                      {t.recordOnsiteMethodLabel}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: "Zelle", label: t.methodZelle },
                        { id: "Card Reader", label: t.methodCardReader },
                        { id: "Check", label: t.methodCheck },
                        { id: "Cash", label: t.methodCash },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedOnsiteMethod(m.id)}
                          className={`h-10 px-2 rounded-xl text-xs font-bold border transition ${
                            selectedOnsiteMethod === m.id
                              ? "bg-zinc-950 text-white border-zinc-950 shadow-xs"
                              : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleConfirmOnsitePayment}
                      className="w-full h-13 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition"
                    >
                      <Banknote className="w-4 h-4 text-emerald-400" />
                      {t.confirmOnsitePaidBtn} (${amountDueOnsite.toFixed(2)})
                    </button>
                  </div>
                </>
              )}

              {/* Bottom Actions */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="h-12 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
                >
                  <Download className="w-4 h-4" />
                  {t.downloadPdfBtn}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-12 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.newVariationBtn}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">{t.step1Title}</h1>
                  <p className="text-slate-300 text-sm mt-1">{t.step1Sub}</p>
                </div>
                <div className="flex flex-col items-center justify-center py-3 select-none">
                  <div className="relative flex items-center justify-center">
                    <span aria-hidden="true" className={`absolute -inset-3 rounded-[2rem] transition-all duration-300 ${isListening ? "bg-amber-400/25 blur-md scale-110" : "bg-amber-500/10 blur-sm scale-100"}`} />
                    {isListening && (<><span aria-hidden="true" className="absolute inset-0 rounded-3xl bg-amber-400/40 animate-ping" /><span aria-hidden="true" className="absolute -inset-4 rounded-[2rem] border-2 border-amber-400/70 animate-pulse" /></>)}
                    <button type="button" aria-label={isListening ? t.listeningBtn : t.speakBtn} onMouseDown={startHoldRecording} onMouseUp={stopHoldRecording} onMouseLeave={stopHoldRecording} onTouchStart={(e) => { e.preventDefault(); startHoldRecording(); }} onTouchEnd={(e) => { e.preventDefault(); stopHoldRecording(); }} onTouchCancel={stopHoldRecording} onContextMenu={(e) => e.preventDefault()} className={`relative z-10 w-32 h-32 rounded-3xl flex items-center justify-center touch-none transition-all duration-200 ease-out ${isListening ? "scale-90 bg-gradient-to-br from-amber-300 via-amber-500 to-red-600 border-4 border-white shadow-[0_0_50px_rgba(251,191,36,0.85)] rotate-2" : "scale-100 bg-gradient-to-b from-[#1A1D2E] to-[#0B0D17] border-4 border-[#D4AF37]/90 shadow-[0_12px_35px_rgba(0,0,0,0.75),0_0_28px_rgba(212,175,55,0.25)] hover:border-amber-300 hover:scale-105 active:scale-90"}`}>
                      <MarginGuardLogoMark className={`w-16 h-16 transition-transform duration-200 ${isListening ? "scale-110" : "scale-100"}`} />
                    </button>
                  </div>
                  <span className={`mt-3.5 text-xs font-bold uppercase tracking-widest transition-colors ${isListening ? "text-amber-300 animate-pulse" : "text-slate-200"}`}>{isListening ? t.listeningBtn : t.speakBtn}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {presetScopes.map((preset) => (
                    <button key={preset.label} type="button" onClick={() => setScope((prev) => (prev ? `${prev} ${preset.text}` : preset.text))} className="h-14 px-3.5 rounded-2xl bg-white text-zinc-900 font-bold text-sm shadow-lg shadow-black/30 hover:bg-amber-50 active:scale-[0.98] transition text-left flex items-center justify-between"><span>+ {preset.label}</span></button>
                  ))}
                </div>
                <div className="bg-white text-zinc-900 rounded-2xl p-4 shadow-xl shadow-black/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">{t.scopeDetailsLabel}{isTranslating && <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />}</label>
                    <div className="flex items-center gap-2.5">
                      {displayedScope.length > 0 && (<button type="button" disabled={isTranslating} onClick={handleTranslateNow} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold hover:bg-amber-200 transition"><Languages className="w-3 h-3" />{t.translateNowBtn}</button>)}
                      <span className="text-xs text-zinc-400 tabular-nums">{displayedScope.length} {t.charsLabel}</span>
                      {displayedScope.length > 0 && (<button type="button" onClick={() => { setScope(""); setInterimText(""); }} className="text-xs font-bold text-red-600 hover:underline">{t.clearScopeBtn}</button>)}
                    </div>
                  </div>
                  <textarea rows={4} value={displayedScope} onChange={(e) => { setInterimText(""); setScope(e.target.value); }} placeholder={t.scopePlaceholder} className={`w-full text-base text-zinc-900 placeholder:text-zinc-400 bg-white rounded-xl p-3.5 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none transition-opacity ${isTranslating ? "opacity-60" : "opacity-100"}`} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div><h1 className="text-2xl font-bold tracking-tight text-white">{t.step2Title}</h1><p className="text-slate-300 text-sm mt-1">{t.step2Sub}</p></div>
                {photoDataUrl ? (
                  <div className="bg-white text-zinc-900 rounded-3xl p-3 shadow-xl shadow-black/40 space-y-3">
                    <img src={photoDataUrl} alt={t.siteEvidenceAlt} className="w-full h-64 object-cover rounded-2xl" />
                    <button type="button" onClick={() => setPhotoDataUrl(null)} className="w-full h-12 rounded-xl bg-red-50 text-red-700 font-bold text-sm flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" />{t.retakePhotoBtn}</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="w-full h-56 rounded-3xl bg-white text-zinc-900 border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-amber-500 transition shadow-xl shadow-black/40">
                      <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center"><Camera className="w-7 h-7" /></div>
                      <div className="text-center"><p className="font-bold text-zinc-900 text-base">{t.uploadPhotoTitle}</p><p className="text-xs text-zinc-500 mt-0.5">{t.uploadPhotoSub}</p></div>
                      <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                    <button type="button" onClick={generateSamplePhoto} className="w-full h-12 rounded-2xl bg-white text-zinc-900 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/30 active:scale-[0.99] transition"><ImageIcon className="w-4 h-4 text-zinc-600" />{t.samplePhotoBtn}</button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div><h1 className="text-2xl font-bold tracking-tight text-white">{t.step3Title}</h1><p className="text-slate-300 text-sm mt-1">{t.step3Sub.replace("{markup}", String(markupPct)).replace("{tax}", String(taxPct))}</p></div>
                <div className="bg-white text-zinc-900 rounded-3xl p-5 shadow-xl shadow-black/40 space-y-3">
                  <div className="flex justify-between items-baseline"><span className="text-sm font-bold uppercase tracking-wide text-zinc-500">{t.extraLaborLabel}</span><span className="text-xs font-semibold text-zinc-500">@ ${hourlyRate}/hr</span></div>
                  <div className="flex items-center justify-between gap-4">
                    <button type="button" onClick={() => setHours((h) => Math.max(0, h - 0.5))} className="w-16 h-16 rounded-2xl bg-zinc-100 text-zinc-900 text-3xl font-bold active:scale-95 transition">-</button>
                    <div className="text-center"><div className="text-4xl font-extrabold tabular-nums text-zinc-900">{hours}</div><div className="text-xs text-zinc-500 font-semibold">{t.hoursUnit}</div></div>
                    <button type="button" onClick={() => setHours((h) => h + 0.5)} className="w-16 h-16 rounded-2xl bg-zinc-950 text-white text-3xl font-bold active:scale-95 transition">+</button>
                  </div>
                </div>
                <div className="bg-white text-zinc-900 rounded-3xl p-5 shadow-xl shadow-black/40 space-y-3">
                  <label className="text-sm font-bold uppercase tracking-wide text-zinc-500 block">{t.materialCostLabel}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-zinc-400">$</span>
                    <input type="number" min={0} value={materialsCost} onChange={(e) => setMaterialsCost(Math.max(0, Number(e.target.value)))} className="w-full h-16 pl-10 pr-4 text-3xl font-extrabold tabular-nums bg-white text-zinc-900 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div className="flex gap-2">{[50, 100, 250].map((amt) => (<button key={amt} type="button" onClick={() => setMaterialsCost((m) => m + amt)} className="flex-1 h-11 rounded-xl bg-zinc-100 text-zinc-900 font-bold text-sm active:scale-95 transition">+${amt}</button>))}</div>
                </div>
                <div className="bg-gradient-to-r from-white/10 to-white/5 border border-white/15 backdrop-blur-md text-white rounded-3xl p-5 shadow-xl space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-300 uppercase tracking-wider font-semibold"><span>{t.clientQuoteLabel}</span><span className="text-emerald-400 font-bold">{t.silentMarkupBadge.replace("{amount}", silentMarkupProfit.toFixed(0))}</span></div>
                  <div className="text-4xl font-extrabold tabular-nums text-amber-400">${finalTotal.toFixed(2)}</div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white text-zinc-900 rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">
                <div className="bg-zinc-950 text-white px-5 py-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0"><Building2 className="w-4 h-4 text-amber-400 shrink-0" /><span className="font-bold text-sm tracking-wide uppercase truncate">{companyName || "Margin Guarda"}</span></div>
                  {userName && (<span className="text-[11px] text-zinc-300 shrink-0">{t.preparedByLabel}: <strong className="text-white">{userName}</strong></span>)}
                </div>
                <div className="p-5 border-b border-dashed border-zinc-300 flex justify-between items-start">
                  <div><h1 className="text-xl font-bold text-zinc-900">{t.workOrderTitle}</h1><p className="text-xs text-zinc-500 mt-0.5">{t.workOrderSub}</p></div>
                  <div className="text-right"><span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold block">{t.dateLabel}</span><span className="text-sm font-semibold text-zinc-800">{todayFormatted}</span></div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">{t.scopeHeading}{isTranslating && <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />}</span>
                      {!isEditingReceiptScope && (<button type="button" onClick={() => { setDraftReceiptScope(scope); setIsEditingReceiptScope(true); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold hover:bg-zinc-200"><Pencil className="w-3 h-3" />{t.editBtn}</button>)}
                    </div>
                    {isEditingReceiptScope ? (
                      <div className="space-y-2">
                        <textarea rows={3} value={draftReceiptScope} onChange={(e) => setDraftReceiptScope(e.target.value)} className="w-full p-3 text-sm bg-white text-zinc-900 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500" />
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setIsEditingReceiptScope(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 text-zinc-700">{t.cancelBtn}</button>
                          <button type="button" onClick={() => { setScope(draftReceiptScope); setIsEditingReceiptScope(false); }} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-950 text-white">{t.saveBtn}</button>
                        </div>
                      </div>
                    ) : (<p className={`text-base text-zinc-900 leading-relaxed bg-zinc-50 p-3.5 rounded-xl border border-zinc-200 transition-opacity ${isTranslating ? "opacity-60" : "opacity-100"}`}>{scope}</p>)}
                  </div>
                  {photoDataUrl && (<div className="space-y-1.5"><span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">{t.photoHeading}</span><img src={photoDataUrl} alt={t.workEvidenceAlt} className="w-full h-40 object-cover rounded-2xl border border-zinc-200" /></div>)}
                  <div className="border-t border-b border-dashed border-zinc-300 py-4 space-y-2">
                    <div className="flex justify-between text-sm text-zinc-600"><span>{t.subtotalLabel}</span><span className="tabular-nums font-medium">${clientSubtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm text-zinc-600"><span>{t.taxLabel}</span><span className="tabular-nums font-medium">${taxAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between items-baseline pt-2"><span className="font-bold text-zinc-900 text-base">{t.totalLabel}</span><span className="text-3xl font-extrabold tabular-nums text-zinc-900">${finalTotal.toFixed(2)}</span></div>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">{t.clientNameLabel}</label>
                      <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder={t.clientNamePlaceholder} className="w-full h-12 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">{t.emailLabel} <span className="text-red-500">*</span></label>
                          {!hasValidClientEmail && (
                            <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold uppercase tracking-wide">{t.emailRequiredTag}</span>
                          )}
                        </div>
                        <button type="button" onClick={() => setClientEmails((prev) => [...prev, ""])} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold hover:bg-amber-200 transition"><Plus className="w-3.5 h-3.5" />{t.addEmailBtn}</button>
                      </div>
                      <div className="space-y-2">
                        {clientEmails.map((emailVal, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="email"
                              required={idx === 0}
                              value={emailVal}
                              onChange={(e) => { const next = [...clientEmails]; next[idx] = e.target.value; setClientEmails(next); }}
                              placeholder={idx === 0 ? t.emailPlaceholder : t.additionalEmailPlaceholder}
                              className={`flex-1 h-12 px-3.5 rounded-xl bg-white text-zinc-900 border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                                idx === 0 && hasSignature && !hasValidClientEmail
                                  ? "border-amber-500 ring-2 ring-amber-500/20"
                                  : "border-zinc-300"
                              }`}
                            />
                            {clientEmails.length > 1 && (<button type="button" aria-label="Remove email" onClick={() => setClientEmails((prev) => prev.filter((_, i) => i !== idx))} className="w-11 h-12 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-red-50 hover:text-red-600 flex items-center justify-center shrink-0 transition"><X className="w-4 h-4" /></button>)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-zinc-500">{t.signHeading}</span>{hasSignature && (<button type="button" onClick={clearSignature} className="text-xs font-semibold text-red-600">{t.clearBtn}</button>)}</div>
                    <p className="text-xs text-zinc-500 leading-snug">{t.signNotice.replace("{company}", companyName || "the contractor")}</p>
                    <div className="relative h-40 w-full rounded-2xl bg-white border-2 border-zinc-300 overflow-hidden touch-none">
                      {!hasSignature && (<span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-zinc-400">{t.signPlaceholder}</span>)}
                      <canvas ref={canvasRef} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} className="w-full h-full cursor-crosshair" />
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
            {step > 1 && (<button type="button" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)} className="h-14 px-5 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition"><ChevronLeft className="w-5 h-5" />{t.backBtn}</button>)}
            {step < 4 ? (
              <button type="button" disabled={step === 1 && scope.trim().length === 0} onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)} className="flex-1 h-14 rounded-2xl bg-white disabled:bg-white/10 text-zinc-950 disabled:text-slate-500 font-bold text-base flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition">
                {step === 1 && t.nextStep1Btn}{step === 2 && (photoDataUrl ? t.nextStep2PhotoBtn : t.nextStep2SkipBtn)}{step === 3 && t.nextStep3Btn}<ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button type="button" disabled={!canApprove || isSubmitting} onClick={handleApproveAndSign} className={`flex-1 h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition active:scale-[0.99] ${canApprove ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-zinc-950 hover:from-emerald-300 hover:to-emerald-400" : "bg-white/10 text-slate-500 cursor-not-allowed"}`}>
                <Check className="w-5 h-5" />{isSubmitting ? t.approvingBtn : t.approveBtn}
              </button>
            )}
          </div>
        </div>
      )}

      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center overflow-y-auto">
          <div className="bg-white text-zinc-900 w-full max-w-lg rounded-t-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-zinc-900">{t.historyTitle}</h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-bold">
                    <Cloud className="w-3 h-3 text-emerald-600" />
                    {ledgerSource === "supabase" ? t.cloudSyncedBadge : t.localCacheBadge}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">{t.historySub}</p>
              </div>
              <button type="button" onClick={() => setShowHistory(false)} className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="bg-zinc-950 text-white rounded-2xl p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">{t.totalProtectedLabel}</span>
                <span className="text-xl font-extrabold text-amber-400 tabular-nums">${totalProtectedAmount.toFixed(2)}</span>
              </div>
              <div className="bg-zinc-100 text-zinc-900 rounded-2xl p-3.5 border border-zinc-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">{t.unpaidBalanceLabel}</span>
                <span className="text-xl font-extrabold text-zinc-900 tabular-nums">${unpaidBalanceAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {isLoadingOrders ? (
                <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 text-amber-500 animate-spin" /></div>
              ) : orders.length === 0 ? (
                <div className="py-10 text-center space-y-1.5 bg-zinc-50 rounded-2xl border border-zinc-200 p-4">
                  <p className="font-bold text-sm text-zinc-800">{t.historyEmptyTitle}</p>
                  <p className="text-xs text-zinc-500">{t.historyEmptySub}</p>
                </div>
              ) : (
                orders.map((ord) => {
                  const isPaid = ord.status === "paid";
                  const formattedDate = ord.created_at
                    ? new Date(ord.created_at).toLocaleDateString(lang === "ES" ? "es-US" : "en-US", { month: "short", day: "numeric" })
                    : "";
                  return (
                    <div key={ord.order_id} className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-zinc-900">#{ord.order_id}</span>
                          {formattedDate && <span className="text-[11px] text-zinc-400">{formattedDate}</span>}
                          {ord.client_name && <span className="text-[11px] font-semibold text-zinc-600 truncate max-w-[110px]">• {ord.client_name}</span>}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${isPaid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                          {isPaid ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {isPaid ? t.statusPaid : t.statusUnpaid}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-700 line-clamp-2">{ord.scope}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-base font-extrabold text-zinc-900 tabular-nums">${Number(ord.total || 0).toFixed(2)}</span>
                        <div className="flex items-center gap-2">
                          {ord.payment_url && !isPaid && (
                            <a href={ord.payment_url} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-lg bg-zinc-900 text-white text-[11px] font-bold inline-flex items-center gap-1">
                              {t.reopenPayLinkBtn}<ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkOrderPaid(ord.order_id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 transition"
                            >
                              {t.markPaidBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center overflow-y-auto">
          <div className="bg-white text-zinc-900 w-full max-w-lg rounded-t-3xl p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div><h2 className="text-lg font-bold text-zinc-900">{t.settingsTitle}</h2><p className="text-xs text-zinc-500">{t.settingsSub}</p></div>
              <button type="button" onClick={() => { persistProfile(); setShowSettings(false); }} className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.companyNameLabel}</label><input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold" /></div>
              <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.userNameLabel}</label><input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold" /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.rateLabel}</label><input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold" /></div>
              <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.markupLabel}</label><input type="number" value={markupPct} onChange={(e) => setMarkupPct(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold" /></div>
              <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.taxPctLabel}</label><input type="number" step="0.1" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 font-bold" /></div>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 block mb-1">{t.dialectSettingLabel}</label>
              <select value={dialect} onChange={(e) => handleDialectChange(e.target.value as SpanishDialect)} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm font-bold">
                {SPANISH_DIALECTS.map((d) => (<option key={d.code} value={d.code}>{d.fullLabel}</option>))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 block mb-1">{t.officeEmailLabel}</label>
              <input type="email" value={contractorEmail} onChange={(e) => setContractorEmail(e.target.value)} placeholder={t.officeEmailPlaceholder} className="w-full h-11 px-3.5 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm" />
            </div>
            <div className="border-t border-zinc-200 pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-emerald-600" />{t.payoutSectionTitle}</span>
                {stripeAccountId && (<span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">{t.stripeConnectedBadge}</span>)}
              </div>
              <button type="button" disabled={isConnectingStripe} onClick={handleConnectStripe} className="w-full h-11 px-3 rounded-xl bg-[#635BFF] hover:bg-[#5249F5] text-white font-bold text-xs flex items-center justify-center gap-2 transition">
                {isConnectingStripe ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}{t.stripeConnectBtn}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.venmoHandleLabel}</label><input type="text" value={venmoHandle} onChange={(e) => setVenmoHandle(e.target.value)} placeholder={t.venmoHandlePlaceholder} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm" /></div>
                <div><label className="text-xs font-bold text-zinc-500 block mb-1">{t.cashAppTagLabel}</label><input type="text" value={cashAppTag} onChange={(e) => setCashAppTag(e.target.value)} placeholder={t.cashAppTagPlaceholder} className="w-full h-11 px-3 rounded-xl bg-white text-zinc-900 border border-zinc-300 text-sm" /></div>
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <button type="button" onClick={() => { persistProfile(); setShowSettings(false); }} className="w-full h-13 rounded-2xl bg-zinc-950 text-white font-bold">{t.saveDefaultsBtn}</button>
              <button type="button" onClick={handleSignOut} className="w-full h-11 rounded-2xl bg-zinc-100 text-zinc-700 font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-zinc-200 transition"><LogOut className="w-4 h-4" />{t.switchProfileBtn}</button>
              <p className="text-center text-[11px] font-semibold tracking-wider uppercase text-zinc-400 pt-1">Margin Guarda V3</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SpeechRecognitionAlternative { transcript: string; }
interface SpeechRecognitionResult { isFinal: boolean; [index: number]: SpeechRecognitionAlternative; }
interface SpeechRecognitionResultList { length: number; [index: number]: SpeechRecognitionResult; }
interface SpeechRecognitionResultEvent { resultIndex: number; results: SpeechRecognitionResultList; }
interface SpeechRecognitionInstance {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void;
}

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
import { getSupabaseBrowserClient, type ChangeOrderRecord } from "../lib/supabase";

const PROFILE_STORAGE_KEY = "marginguard_contractor_profile_v1";
const ORDERS_STORAGE_KEY = "marginguard_orders_ledger_v1";

const PLATFORM_FEE_PCT = Math.max(
  0,
  Number(process.env.NEXT_PUBLIC_STRIPE_PLATFORM_FEE_PCT || 1.5)
);
const PRO_PRICE_LABEL = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL || "$29/mo";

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
  plan?: "free" | "pro";
  stripeCustomerId?: string;
}

const MG_LOGO_PIECES: { points: string; isAccent?: boolean }[] = [
  { points: "42,57.5 0,32 0,0 42.5,24" },
  { points: "263,57.5 261.5,57 261.5,24 304,0 304,32" },
  { points: "160,117.5 158.5,116 158.5,85 160,83.5 250,31.5 251.5,33 251.5,64" },
  { points: "145,117.5 55,65.5 52.5,63 53.5,32 145.5,84.5" },
  { points: "28,185.5 0,169 0,53.5 28.5,70" },
  { points: "277,118.5 275.5,118 275.5,71 304,53.5 304,102" },
  { points: "159,285.5 158.5,140 256,81.5 257.5,83 257.5,134 227.5,152 225,138 189.5,159 189.5,233 226.5,212 226.5,184 205.5,196.5 205.5,172 257.5,141.5 257.5,228" },
  { points: "145,285.5 116.5,268 116,166.5 97,187.5 76,151 76,245 46.5,227 47,83 78,101.5 103.5,147 120.5,127 145.5,141.5" },
  { points: "277,185.5 275.5,185 275.5,133 304,116.5 304,169", isAccent: true },
  { points: "42,279.5 0,254 0,183.5 28.5,200 28.5,236 42.5,245" },
  { points: "262,279.5 261.5,246 275.5,237 275.5,200 304,183.5 304,254" },
  { points: "145,339.5 56,287.5 52.5,284 53.5,253 145.5,306" },
  { points: "160,339.5 158.5,339 158.5,307 161,304.5 250,253 251.5,254.5 251.5,285.5" },
];

// Clockwise perimeter loop starting directly below the resting orange square (index 8 -> 10)
const MG_PERIMETER_LOOP = [10, 12, 11, 9, 4, 0, 3, 2, 1, 5, 8];

function getPieceExplodeOffset(points: string): { dx: number; dy: number } {
  const coords = points
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return { x: x || 0, y: y || 0 };
    });
  if (coords.length === 0) return { dx: 0, dy: 0 };
  const cx = coords.reduce((acc, p) => acc + p.x, 0) / coords.length;
  const cy = coords.reduce((acc, p) => acc + p.y, 0) / coords.length;
  const vx = cx - 152;
  const vy = cy - 170;
  const dist = Math.hypot(vx, vy) || 1;
  return {
    dx: Math.round((vx / dist) * 28),
    dy: Math.round((vy / dist) * 28),
  };
}

function MarginGuardLogoMark({
  className = "w-14 h-14",
  inverted = false,
  tracing = false,
  assemble = false,
  traceSpeedMs = 100,
}: {
  className?: string;
  inverted?: boolean;
  tracing?: boolean;
  assemble?: boolean;
  traceSpeedMs?: number;
}) {
  const [loopStep, setLoopStep] = useState(0);

  useEffect(() => {
    if (!tracing) {
      setLoopStep(0);
      return;
    }
    setLoopStep(0);
    const timer = window.setInterval(() => {
      setLoopStep((prev) => (prev + 1) % MG_PERIMETER_LOOP.length);
    }, traceSpeedMs);
    return () => window.clearInterval(timer);
  }, [tracing, traceSpeedMs]);

  const baseFill = inverted ? "#F4F2EC" : "#111111";
  const activeOrangeIdx = tracing ? MG_PERIMETER_LOOP[loopStep] : -1;

  return (
    <svg
      viewBox="-14 -14 332 368"
      aria-hidden="true"
      className={`overflow-visible select-none ${className}`}
    >
      <g>
        {MG_LOGO_PIECES.map((piece, idx) => {
          const fill = tracing
            ? idx === activeOrangeIdx
              ? "#FF4D00"
              : inverted
              ? "#F4F2EC"
              : "#FFFFFF"
            : piece.isAccent
            ? "#FF4D00"
            : baseFill;
          const offset = assemble ? getPieceExplodeOffset(piece.points) : { dx: 0, dy: 0 };
          return (
            <polygon
              key={`piece-${idx}`}
              points={piece.points}
              fill={fill}
              className={assemble ? "mg-logo-piece-assemble" : undefined}
              style={
                assemble
                  ? ({
                      "--mg-dx": `${offset.dx}px`,
                      "--mg-dy": `${offset.dy}px`,
                      animationDelay: `${idx * 32}ms`,
                      transition: "fill 90ms linear",
                    } as React.CSSProperties)
                  : { transition: "fill 90ms linear" }
              }
            />
          );
        })}
      </g>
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
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);
  const [splashKey, setSplashKey] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [googleAvatarUrl, setGoogleAvatarUrl] = useState<string>("");
  const [isGoogleAuthLoading, setIsGoogleAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [contractorEmail, setContractorEmail] = useState<string>("");
  const [stripeAccountId, setStripeAccountId] = useState<string>("");
  const [venmoHandle, setVenmoHandle] = useState<string>("");
  const [cashAppTag, setCashAppTag] = useState<string>("");
  const [isConnectingStripe, setIsConnectingStripe] = useState<boolean>(false);
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [stripeCustomerId, setStripeCustomerId] = useState<string>("");
  const [showProModal, setShowProModal] = useState<boolean>(false);
  const [isUpgradingPro, setIsUpgradingPro] = useState<boolean>(false);
  const [proBannerMsg, setProBannerMsg] = useState<string | null>(null);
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
  const [fieldView, setFieldView] = useState<"terminal" | "ledger">("terminal");
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "unpaid" | "paid">("all");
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
        if (loaded.plan === "pro") setPlan("pro");
        if (loaded.stripeCustomerId) setStripeCustomerId(loaded.stripeCustomerId);
        if (loaded.companyName?.trim() && loaded.userName?.trim()) {
          setIsLoggedIn(true);
          fetchOrdersLedger(loaded.companyName);
          fetch(`/api/subscription?company=${encodeURIComponent(loaded.companyName.trim())}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((subData) => {
              if (subData?.plan === "pro") {
                setPlan("pro");
                if (subData.stripeCustomerId) setStripeCustomerId(subData.stripeCustomerId);
                localStorage.setItem(
                  PROFILE_STORAGE_KEY,
                  JSON.stringify({
                    ...loaded,
                    plan: "pro",
                    stripeCustomerId: subData.stripeCustomerId || loaded.stripeCustomerId,
                  })
                );
              }
            })
            .catch(() => {});
        }
      }
      const params = new URLSearchParams(window.location.search);
      const returnedAcct = params.get("stripe_connected");
      if (returnedAcct) {
        setStripeAccountId(returnedAcct);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...loaded, stripeAccountId: returnedAcct }));
        window.history.replaceState({}, "", window.location.pathname);
      }
      if (params.get("pro_upgraded") === "1") {
        const checkoutSessionId = params.get("session_id") || "";
        window.history.replaceState({}, "", window.location.pathname);
        if (checkoutSessionId) {
          fetch("/api/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: checkoutSessionId,
              companyName: loaded.companyName || "",
              contractorEmail: loaded.contractorEmail || "",
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((resData) => {
              if (resData?.activated || resData?.plan === "pro") {
                setPlan("pro");
                if (resData.stripeCustomerId) setStripeCustomerId(resData.stripeCustomerId);
                setProBannerMsg("Margin Guarda Pro Activated — Unlimited Change Orders Unlocked");
                localStorage.setItem(
                  PROFILE_STORAGE_KEY,
                  JSON.stringify({
                    ...loaded,
                    plan: "pro",
                    stripeCustomerId: resData.stripeCustomerId || loaded.stripeCustomerId,
                  })
                );
              }
            })
            .catch(() => {});
        } else {
          setPlan("pro");
          setProBannerMsg("Margin Guarda Pro Activated — Unlimited Change Orders Unlocked");
        }
      }
    } catch {} finally { setIsHydrated(true); }
  }, [fetchOrdersLedger]);

  const dismissSplash = useCallback(() => {
    setSplashExiting(true);
    window.setTimeout(() => {
      setShowSplash(false);
      setSplashExiting(false);
    }, 320);
  }, []);

  const replaySplash = useCallback(() => {
    setSplashExiting(false);
    setSplashKey((k) => k + 1);
    setShowSplash(true);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const exitTimer = window.setTimeout(() => {
      dismissSplash();
    }, 1950);
    return () => window.clearTimeout(exitTimer);
  }, [showSplash, splashKey, dismissSplash]);

  const syncGoogleUserSession = useCallback(
    async (user: { id: string; email?: string; user_metadata?: Record<string, unknown> }) => {
      const email = (user.email || "").trim();
      const metaName = String(
        user.user_metadata?.full_name || user.user_metadata?.name || ""
      ).trim();
      const avatar = String(user.user_metadata?.avatar_url || "").trim();

      setAuthUserId(user.id);
      if (email) setContractorEmail(email);
      if (metaName) setUserName((prev) => prev.trim() || metaName);
      if (avatar) setGoogleAvatarUrl(avatar);

      let localSaved: Partial<ContractorProfile> = {};
      try {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (raw) localSaved = JSON.parse(raw) as Partial<ContractorProfile>;
      } catch {}

      const supabase = getSupabaseBrowserClient();
      if (supabase && email) {
        const { data: cloudProfile } = await supabase
          .from("contractor_profiles")
          .select("*")
          .eq("email", email.toLowerCase())
          .maybeSingle();

        if (cloudProfile?.company_name) {
          const resolvedCompany = String(cloudProfile.company_name).trim();
          const resolvedName = String(
            cloudProfile.user_name || metaName || localSaved.userName || ""
          ).trim();
          setCompanyName(resolvedCompany);
          if (resolvedName) setUserName(resolvedName);
          if (typeof cloudProfile.hourly_rate === "number") setHourlyRate(cloudProfile.hourly_rate);
          if (typeof cloudProfile.markup_pct === "number") setMarkupPct(cloudProfile.markup_pct);
          if (typeof cloudProfile.tax_pct === "number") setTaxPct(cloudProfile.tax_pct);
          if (cloudProfile.stripe_account_id) setStripeAccountId(cloudProfile.stripe_account_id);
          if (cloudProfile.venmo_handle) setVenmoHandle(cloudProfile.venmo_handle);
          if (cloudProfile.cash_app_tag) setCashAppTag(cloudProfile.cash_app_tag);
          if (cloudProfile.plan === "pro") setPlan("pro");

          try {
            localStorage.setItem(
              PROFILE_STORAGE_KEY,
              JSON.stringify({
                ...localSaved,
                companyName: resolvedCompany,
                userName: resolvedName,
                contractorEmail: email,
                hourlyRate: cloudProfile.hourly_rate ?? localSaved.hourlyRate ?? 95,
                markupPct: cloudProfile.markup_pct ?? localSaved.markupPct ?? 25,
                taxPct: cloudProfile.tax_pct ?? localSaved.taxPct ?? 8.5,
                stripeAccountId: cloudProfile.stripe_account_id ?? localSaved.stripeAccountId ?? "",
                venmoHandle: cloudProfile.venmo_handle ?? localSaved.venmoHandle ?? "",
                cashAppTag: cloudProfile.cash_app_tag ?? localSaved.cashAppTag ?? "",
                plan: cloudProfile.plan === "pro" ? "pro" : localSaved.plan ?? "free",
              })
            );
          } catch {}

          setIsLoggedIn(true);
          fetchOrdersLedger(resolvedCompany);
          return;
        }
      }

      if (localSaved.companyName?.trim() && (metaName || localSaved.userName?.trim())) {
        const resolvedName = (metaName || localSaved.userName || "").trim();
        try {
          localStorage.setItem(
            PROFILE_STORAGE_KEY,
            JSON.stringify({
              ...localSaved,
              companyName: localSaved.companyName.trim(),
              userName: resolvedName,
              contractorEmail: email || localSaved.contractorEmail || "",
            })
          );
        } catch {}
        setIsLoggedIn(true);
        fetchOrdersLedger(localSaved.companyName.trim());
      }
    },
    [fetchOrdersLedger]
  );

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        syncGoogleUserSession(data.session.user);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        syncGoogleUserSession(session.user);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncGoogleUserSession]);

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
        plan: overrides?.plan ?? plan,
        stripeCustomerId: overrides?.stripeCustomerId ?? stripeCustomerId,
      }));
    } catch {}
  };

  const nowDate = new Date();
  const monthlyOrdersCount = orders.filter((o) => {
    if (!o.created_at) return true;
    const d = new Date(o.created_at);
    return d.getFullYear() === nowDate.getFullYear() && d.getMonth() === nowDate.getMonth();
  }).length;
  const isPro = plan === "pro";

  const handleExportCsv = () => {
    if (!isPro) {
      setShowProModal(true);
      return;
    }
    const headers = [
      "Order ID",
      "Date",
      "Client",
      "Scope",
      "Hours",
      "Hourly Rate",
      "Materials Cost",
      "Markup %",
      "Subtotal",
      "Tax",
      "Total",
      "Status",
      "Paid Method",
    ];
    const rows = orders.map((o) => [
      o.order_id,
      o.created_at ? new Date(o.created_at).toISOString().slice(0, 10) : "",
      `"${(o.client_name || "").replace(/"/g, '""')}"`,
      `"${(o.scope || "").replace(/"/g, '""')}"`,
      Number(o.hours || 0).toFixed(2),
      Number(o.hourly_rate || 0).toFixed(2),
      Number(o.materials_cost || 0).toFixed(2),
      Number(o.markup_pct || 0).toFixed(1),
      Number(o.subtotal || 0).toFixed(2),
      Number(o.tax || 0).toFixed(2),
      Number(o.total || 0).toFixed(2),
      o.status,
      o.paid_method || "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("
");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(companyName || "MarginGuarda").replace(/[^a-z0-9]/gi, "_")}_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpgradeToPro = async () => {
    if (isUpgradingPro) return;
    setIsUpgradingPro(true);
    try {
      persistProfile();
      const res = await fetch("/api/upgrade-pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim(),
          userName: userName.trim(),
          contractorEmail: contractorEmail.trim(),
        }),
      });
      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      alert(data?.error || "Configure STRIPE_SECRET_KEY in Vercel to enable Pro checkout.");
    } catch {
      alert("Unable to connect to Stripe Pro checkout.");
    } finally {
      setIsUpgradingPro(false);
    }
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

  const handleGoogleAuth = async () => {
    setAuthError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError(
        lang === "ES"
          ? "Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel para activar Google."
          : "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel to enable Google sign-in."
      );
      return;
    }

    setIsGoogleAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setAuthError(error.message);
        setIsGoogleAuthLoading(false);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed");
      setIsGoogleAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !userName.trim()) return;
    const cleanCompany = companyName.trim();
    const cleanUser = userName.trim();
    const cleanEmail = contractorEmail.trim();

    persistProfile({
      companyName: cleanCompany,
      userName: cleanUser,
      contractorEmail: cleanEmail,
    });

    const supabase = getSupabaseBrowserClient();
    if (supabase && cleanEmail) {
      await supabase.from("contractor_profiles").upsert(
        {
          email: cleanEmail.toLowerCase(),
          auth_user_id: authUserId,
          company_name: cleanCompany,
          user_name: cleanUser,
          avatar_url: googleAvatarUrl || null,
          hourly_rate: hourlyRate,
          markup_pct: markupPct,
          tax_pct: taxPct,
          stripe_account_id: stripeAccountId || null,
          venmo_handle: venmoHandle || null,
          cash_app_tag: cashAppTag || null,
          plan,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
    }

    setCompanyName(cleanCompany);
    setUserName(cleanUser);
    setContractorEmail(cleanEmail);
    setIsLoggedIn(true);
    fetchOrdersLedger(cleanCompany);
  };

  const handleSignOut = async () => {
    setShowSettings(false);
    setShowHistory(false);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUserId(null);
    setGoogleAvatarUrl("");
    setIsLoggedIn(false);
  };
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
      doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(255, 77, 0);
      doc.text(companyName.trim().toUpperCase(), margin, y); y += 22;
    }
    doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.setTextColor(24, 24, 27);
    doc.text(t.workOrderTitle, margin, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(113, 113, 122);
    const metaParts = [`${t.refLabel} #${refId}`, `${t.dateLabel}: ${todayFormatted}`, userName.trim() ? `${t.preparedByLabel}: ${userName.trim()}` : ""].filter(Boolean);
    doc.text(metaParts.join("  |  "), margin, y + 18);
    if (clientName.trim()) { y += 16; doc.text(`${lang === "ES" ? "Cliente" : "Client"}: ${clientName.trim()}`, margin, y + 18); }
    y += 40; doc.setDrawColor(17, 17, 17); doc.line(margin, y, pageWidth - margin, y); y += 24;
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
    doc.setDrawColor(17, 17, 17); doc.line(margin, y, pageWidth - margin, y); y += 22;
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
  const collectedAmount = orders
    .filter((o) => o.status === "paid")
    .reduce((acc, o) => acc + Number(o.total || 0), 0);
  const unpaidBalanceAmount = orders
    .filter((o) => o.status !== "paid")
    .reduce((acc, o) => acc + Number(o.total || 0), 0);
  const totalMarginCaptured = orders.reduce((acc, o) => {
    const mat = Number(o.materials_cost || 0);
    const mk = Number(o.markup_pct || 0);
    return acc + mat * (mk / 100);
  }, 0);
  const unpaidOrdersCount = orders.filter((o) => o.status !== "paid").length;
  const filteredLedgerOrders = orders.filter((o) => {
    if (ledgerFilter === "unpaid") return o.status !== "paid";
    if (ledgerFilter === "paid") return o.status === "paid";
    return true;
  });

  const swissFontAndGridStyles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap');
      :root {
        --mg-bg: #F4F2EC;
        --mg-ink: #111111;
        --mg-accent: #FF4D00;
        --mg-signal: #1D4ED8;
      }
      .mg-swiss-root {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        background-color: #F4F2EC;
        color: #111111;
      }
      .mg-display {
        font-family: 'Archivo', 'Inter', sans-serif;
      }
      .mg-mono {
        font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
      }
      @keyframes mgPieceSnap {
        0% {
          opacity: 0;
          transform: translate(var(--mg-dx, 0px), var(--mg-dy, 0px)) scale(0.86);
        }
        70% {
          opacity: 1;
          transform: translate(0px, 0px) scale(1.02);
        }
        100% {
          opacity: 1;
          transform: translate(0px, 0px) scale(1);
        }
      }
      .mg-logo-piece-assemble {
        transform-box: fill-box;
        transform-origin: center;
        opacity: 0;
        animation: mgPieceSnap 460ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes mgSplashBarFill {
        0% { width: 0%; }
        100% { width: 100%; }
      }
      .mg-splash-progress {
        animation: mgSplashBarFill 1850ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes mgScanSweep {
        0% { transform: translateY(-100%); opacity: 0; }
        25% { opacity: 0.7; }
        75% { opacity: 0.7; }
        100% { transform: translateY(340%); opacity: 0; }
      }
      .mg-scanline {
        animation: mgScanSweep 1900ms ease-in-out infinite;
      }
      @keyframes mgFadeSlideUp {
        0% { opacity: 0; transform: translateY(10px); }
        100% { opacity: 1; transform: translateY(0px); }
      }
      .mg-reveal-up {
        opacity: 0;
        animation: mgFadeSlideUp 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
    `}</style>
  );

  const animatedSplashOverlay = (
    <div
      key={`splash-${splashKey}`}
      onClick={dismissSplash}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") dismissSplash();
      }}
      aria-label="Margin Guarda Launch Animation"
      className={`fixed inset-0 z-[100] bg-[#111111] text-[#F4F2EC] flex flex-col justify-between p-6 select-none cursor-pointer overflow-hidden transition-all duration-300 ${
        splashExiting ? "opacity-0 -translate-y-3 pointer-events-none" : "opacity-100 translate-y-0"
      }`}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(244, 242, 236, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 242, 236, 0.06) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      {/* Top Telemetry Bar */}
      <div className="max-w-lg w-full mx-auto flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#FF4D00] animate-ping" />
          <span className="mg-mono text-[11px] font-bold uppercase tracking-widest text-[#F4F2EC]/80">
            MARGIN GUARDA // V3.0
          </span>
        </div>
        <span className="mg-mono px-2 py-0.5 rounded bg-[#FF4D00]/15 border border-[#FF4D00] text-[#FF4D00] text-[10px] font-bold uppercase tracking-widest">
          FIELD TERMINAL
        </span>
      </div>

      {/* Center Geometric Assembly & Clockwise Perimeter Pulse Stage */}
      <div className="max-w-lg w-full mx-auto flex flex-col items-center text-center my-auto">
        <div className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-3xl bg-[#181818] border-2 border-[#F4F2EC]/20 shadow-[0_0_0_1px_#111111,10px_10px_0px_#FF4D00] flex items-center justify-center overflow-hidden">
          {/* Corner Calibration Brackets */}
          <span className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-[#FF4D00]" />
          <span className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-[#FF4D00]" />
          <span className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 border-[#FF4D00]" />
          <span className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 border-[#FF4D00]" />

          {/* Sweeping Laser Scanline */}
          <div
            aria-hidden="true"
            className="mg-scanline pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#FF4D00]/20 to-transparent"
          />

          <MarginGuardLogoMark
            inverted
            assemble
            tracing
            traceSpeedMs={75}
            className="w-32 h-32 sm:w-36 sm:h-36 relative z-10"
          />
        </div>

        <div className="mt-7 space-y-1.5 mg-reveal-up" style={{ animationDelay: "260ms" }}>
          <span className="mg-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF4D00] block">
            // PROTECT EVERY CHANGE ORDER
          </span>
          <h1 className="mg-display text-3xl sm:text-4xl font-extrabold tracking-tight uppercase text-[#F4F2EC]">
            Margin Guarda
          </h1>
          <p className="mg-mono text-xs text-[#F4F2EC]/70 tracking-wider uppercase">
            Instant Field Approvals · Zero Unbilled Scope
          </p>
        </div>

        {/* Boot Sequence Telemetry */}
        <div
          className="mt-6 w-full max-w-xs bg-[#181818]/90 border border-[#F4F2EC]/15 rounded-xl p-3 text-left space-y-1.5 mg-reveal-up"
          style={{ animationDelay: "460ms" }}
        >
          <div className="flex items-center justify-between mg-mono text-[10px]">
            <span className="text-[#F4F2EC]/65">01 // SHIELD GEOMETRY</span>
            <span className="text-emerald-400 font-bold">LOCKED</span>
          </div>
          <div className="flex items-center justify-between mg-mono text-[10px]">
            <span className="text-[#F4F2EC]/65">02 // MARKUP & TAX ENGINE</span>
            <span className="text-emerald-400 font-bold">READY</span>
          </div>
          <div className="flex items-center justify-between mg-mono text-[10px]">
            <span className="text-[#F4F2EC]/65">03 // ONSITE STRIPE & LEDGER</span>
            <span className="text-[#FF4D00] font-bold">ONLINE</span>
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar & Tap-to-Skip */}
      <div className="max-w-lg w-full mx-auto space-y-2.5 pb-2">
        <div className="w-full h-1.5 bg-[#F4F2EC]/15 rounded-full overflow-hidden">
          <div className="mg-splash-progress h-full bg-[#FF4D00]" />
        </div>
        <div className="flex items-center justify-between mg-mono text-[10px] uppercase tracking-widest text-[#F4F2EC]/55">
          <span>SWISS INDUSTRIAL STANDARD</span>
          <span className="text-[#F4F2EC]/85 font-bold">TAP TO ENTER →</span>
        </div>
      </div>
    </div>
  );

  if (!isHydrated) {
    return (
      <div className="mg-swiss-root min-h-screen bg-[#111111]">
        {swissFontAndGridStyles}
        {animatedSplashOverlay}
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mg-swiss-root relative min-h-screen bg-[#F4F2EC] text-[#111111] flex flex-col antialiased overflow-x-hidden">
        {swissFontAndGridStyles}
        {showSplash && animatedSplashOverlay}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17, 17, 17, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17, 17, 17, 0.07) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <header className="relative z-10 border-b-2 border-[#111111] bg-[#F4F2EC]/95 backdrop-blur-md">
          <div className="max-w-lg w-full mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center shrink-0">
                <MarginGuardLogoMark inverted className="w-6 h-6" />
              </div>
              <span className="mg-display font-extrabold tracking-tight text-[#111111] text-base uppercase">
                Margin Guarda
              </span>
              <span className="mg-mono px-1.5 py-0.5 rounded bg-[#FF4D00] text-[#F4F2EC] text-[10px] font-bold tracking-wider uppercase">
                V3
              </span>
            </div>
            <div className="flex items-center bg-white border border-[#111111] p-0.5 rounded-lg">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`mg-mono px-2.5 py-1 rounded-md text-xs font-bold transition ${
                    lang === code
                      ? "bg-[#111111] text-[#F4F2EC]"
                      : "text-[#111111]/70 hover:text-[#111111]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </header>
        <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 py-6 flex flex-col justify-center space-y-4">
          {/* Animated Swiss Industrial Hero Stage */}
          <div className="bg-[#111111] text-[#F4F2EC] rounded-2xl p-5 border-2 border-[#111111] shadow-[6px_6px_0px_#FF4D00] relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="mg-mono text-[10px] font-bold uppercase tracking-widest text-[#FF4D00]">
                // {t.loginBadge}
              </span>
              <button
                type="button"
                onClick={replaySplash}
                className="mg-mono px-2 py-0.5 rounded bg-[#F4F2EC]/10 hover:bg-[#FF4D00] text-[#F4F2EC] text-[10px] font-bold uppercase tracking-wider transition"
              >
                ↻ Replay Intro
              </button>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl bg-[#1A1A1A] border border-[#F4F2EC]/20 flex items-center justify-center shrink-0">
                <MarginGuardLogoMark
                  inverted
                  assemble
                  tracing
                  traceSpeedMs={105}
                  className="w-14 h-14"
                />
              </div>
              <div className="min-w-0">
                <h1 className="mg-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F2EC] uppercase leading-tight">
                  {t.loginTitle}
                </h1>
                <p className="text-[#F4F2EC]/75 text-xs sm:text-sm mt-1 leading-snug">
                  {t.loginSub}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white text-[#111111] rounded-xl p-6 border-2 border-[#111111] shadow-[6px_6px_0px_#111111] space-y-4">
            {/* Log In / Sign Up Mode Switcher */}
            <div className="grid grid-cols-2 bg-[#F4F2EC] p-1 rounded-lg border border-[#111111]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError(null);
                }}
                className={`mg-display py-2 rounded-md text-xs font-extrabold uppercase tracking-wider transition ${
                  authMode === "signin"
                    ? "bg-[#111111] text-[#F4F2EC]"
                    : "text-[#111111]/70 hover:text-[#111111]"
                }`}
              >
                {lang === "ES" ? "Iniciar Sesión" : "Log In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError(null);
                }}
                className={`mg-display py-2 rounded-md text-xs font-extrabold uppercase tracking-wider transition ${
                  authMode === "signup"
                    ? "bg-[#FF4D00] text-white"
                    : "text-[#111111]/70 hover:text-[#111111]"
                }`}
              >
                {lang === "ES" ? "Crear Cuenta" : "Sign Up"}
              </button>
            </div>

            {/* Google OAuth Sign Up / Log In Button */}
            {!authUserId ? (
              <button
                type="button"
                disabled={isGoogleAuthLoading}
                onClick={handleGoogleAuth}
                className="mg-display w-full h-14 px-4 rounded-lg bg-white hover:bg-[#F4F2EC] text-[#111111] border-2 border-[#111111] shadow-[4px_4px_0px_#111111] font-extrabold text-sm uppercase tracking-wide flex items-center justify-center gap-3 transition active:translate-y-0.5 disabled:opacity-60"
              >
                {isGoogleAuthLoading ? (
                  <Loader2 className="w-5 h-5 text-[#FF4D00] animate-spin" />
                ) : (
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7.01-5.16H.98v3.14C3.05 21.25 7.24 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M4.99 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H.98C.36 7.39 0 8.79 0 10.28s.36 2.89.98 4.13l4.01-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.75.98 6.85l4.01 3.14c.99-2.96 3.75-5.24 7.01-5.24Z"
                    />
                  </svg>
                )}
                <span>
                  {authMode === "signup"
                    ? lang === "ES"
                      ? "Registrarse con Google"
                      : "Sign Up with Google"
                    : lang === "ES"
                    ? "Continuar con Google"
                    : "Continue with Google"}
                </span>
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-[#111111] text-[#F4F2EC] border border-[#111111] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {googleAvatarUrl ? (
                    <img
                      src={googleAvatarUrl}
                      alt={userName || "Google account"}
                      className="w-8 h-8 rounded-full border border-[#FF4D00] shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#FF4D00] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {(userName || contractorEmail || "G").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#FF4D00] block">
                      {lang === "ES" ? "CONECTADO CON GOOGLE" : "GOOGLE ACCOUNT VERIFIED"}
                    </span>
                    <span className="text-xs font-semibold truncate block">{contractorEmail}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mg-mono text-[11px] font-bold uppercase underline text-[#F4F2EC]/80 hover:text-[#FF4D00] shrink-0"
                >
                  {lang === "ES" ? "Salir" : "Sign out"}
                </button>
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-lg bg-[#FF4D00]/10 border border-[#FF4D00] text-xs font-semibold text-[#111111]">
                {authError}
              </div>
            )}

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-[#111111]/20" />
              <span className="mg-mono shrink mx-3 text-[10px] font-bold uppercase tracking-widest text-[#111111]/55">
                {authUserId
                  ? lang === "ES"
                    ? "COMPLETA TU EMPRESA"
                    : "FINISH COMPANY SETUP"
                  : lang === "ES"
                  ? "O PERFIL RÁPIDO DE CAMPO"
                  : "OR QUICK FIELD PROFILE"}
              </span>
              <div className="flex-grow border-t border-[#111111]/20" />
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#FF4D00]" />
                  {t.companyNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={t.companyNamePlaceholder}
                  className="w-full h-13 px-3.5 rounded-lg bg-[#F4F2EC]/50 text-[#111111] border border-[#111111]/40 text-base font-medium focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#FF4D00]" />
                  {t.userNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder={t.userNamePlaceholder}
                  className="w-full h-13 px-3.5 rounded-lg bg-[#F4F2EC]/50 text-[#111111] border border-[#111111]/40 text-base font-medium focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  {t.loginEmailLabel}
                </label>
                <input
                  type="email"
                  readOnly={Boolean(authUserId && contractorEmail)}
                  value={contractorEmail}
                  onChange={(e) => setContractorEmail(e.target.value)}
                  placeholder={t.loginEmailPlaceholder}
                  className="w-full h-12 px-3.5 rounded-lg bg-[#F4F2EC]/50 text-[#111111] border border-[#111111]/40 text-sm focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00] read-only:opacity-75"
                />
              </div>
              <button
                type="submit"
                disabled={!companyName.trim() || !userName.trim()}
                className="mg-display w-full h-14 mt-2 rounded-lg bg-[#111111] hover:bg-[#FF4D00] disabled:bg-[#111111]/25 text-[#F4F2EC] font-bold uppercase tracking-wide text-base flex items-center justify-center gap-2 transition active:translate-y-0.5"
              >
                {t.loginContinueBtn}
                <ArrowRight className="w-5 h-5" />
              </button>
              <p className="mg-mono text-[11px] text-center text-[#111111]/60 pt-1">{t.loginNote}</p>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="mg-swiss-root relative min-h-screen bg-[#F4F2EC] text-[#111111] flex flex-col antialiased overflow-x-hidden">
      {swissFontAndGridStyles}
      {showSplash && animatedSplashOverlay}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(17, 17, 17, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(17, 17, 17, 0.065) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <header className="sticky top-0 z-30 bg-[#F4F2EC]/95 backdrop-blur-md border-b-2 border-[#111111]">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#111111] flex items-center justify-center shrink-0">
              <MarginGuardLogoMark inverted className="w-6 h-6" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="mg-display font-extrabold tracking-tight text-[#111111] text-sm uppercase block truncate">
                {companyName || "Margin Guarda"}
              </span>
              <span className="mg-mono text-[11px] text-[#111111]/65 block truncate">{userName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#111111] px-2.5 py-1 rounded-lg shrink-0">
            <span className="mg-mono text-[11px] font-bold text-[#111111] uppercase tracking-wide whitespace-nowrap">
              {t.stepIndicator.replace("{step}", String(step))}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((dot) => (
                <div
                  key={dot}
                  className={`h-2 rounded-xs transition-all duration-200 ${
                    dot === step
                      ? "w-4 bg-[#FF4D00]"
                      : dot < step
                      ? "w-2 bg-[#111111]"
                      : "w-2 bg-[#111111]/20"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-white border border-[#111111] p-0.5 rounded-lg">
              {(["EN", "ES"] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => handleLanguageSwitch(code)}
                  className={`mg-mono px-2 py-1 rounded-md text-xs font-bold transition ${
                    lang === code
                      ? "bg-[#111111] text-[#F4F2EC]"
                      : "text-[#111111]/70 hover:text-[#111111]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                fetchOrdersLedger(companyName);
                setShowHistory(true);
              }}
              aria-label={t.historyAria}
              className="relative w-9 h-9 rounded-lg bg-white border border-[#111111] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F2EC] active:scale-95 transition"
            >
              <ClipboardList className="w-4 h-4" />
              {orders.length > 0 && (
                <span className="mg-mono absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded bg-[#FF4D00] text-white border border-[#111111] text-[10px] font-bold flex items-center justify-center">
                  {orders.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label={t.pricingDefaultsAria}
              className="w-9 h-9 rounded-lg bg-[#111111] text-[#F4F2EC] flex items-center justify-center hover:bg-[#FF4D00] active:scale-95 transition"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {lang === "ES" && (
          <div className="border-t border-[#111111]/20 bg-[#EAE7DF]">
            <div className="max-w-lg mx-auto px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]/70 shrink-0 mr-1">
                Dialecto //
              </span>
              {SPANISH_DIALECTS.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  disabled={isTranslating}
                  onClick={() => handleDialectChange(d.code)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap border transition shrink-0 ${
                    dialect === d.code
                      ? "bg-[#1D4ED8] text-white border-[#111111]"
                      : "bg-white text-[#111111] border-[#111111]/30 hover:border-[#111111]"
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
        {proBannerMsg && (
          <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-[#111111] text-[#F4F2EC] border-2 border-[#FF4D00] flex items-center justify-between gap-2">
            <span className="mg-mono text-xs font-bold uppercase tracking-wide text-[#FF4D00]">
              ★ {proBannerMsg}
            </span>
            <button
              type="button"
              onClick={() => setProBannerMsg(null)}
              className="text-xs font-bold text-[#F4F2EC]/70 hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {/* Financial Field Telemetry Deck */}
        <section
          aria-label="Field Financial Telemetry"
          className="mb-4 bg-[#111111] text-[#F4F2EC] rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0px_#FF4D00] overflow-hidden"
        >
          <div className="px-3.5 py-2 border-b border-[#F4F2EC]/15 flex items-center justify-between gap-2">
            <span className="mg-mono text-[10px] font-bold uppercase tracking-widest text-[#F4F2EC]/70">
              // FIELD CASHFLOW // UNLIMITED ORDERS
            </span>
            <button
              type="button"
              onClick={() => setShowProModal(true)}
              className={`mg-mono px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition ${
                isPro
                  ? "bg-[#FF4D00] text-white"
                  : "bg-[#F4F2EC]/10 text-[#F4F2EC] hover:bg-[#FF4D00] hover:text-white border border-[#F4F2EC]/25"
              }`}
            >
              {isPro ? "PRO // 0% FEE" : `STARTER // ${PLATFORM_FEE_PCT}% FEE · GO PRO`}
            </button>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#F4F2EC]/15">
            <button
              type="button"
              onClick={() => {
                setLedgerFilter("paid");
                setFieldView("ledger");
              }}
              className="p-3 text-left hover:bg-[#F4F2EC]/5 transition"
            >
              <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F2EC]/65 block">
                Collected
              </span>
              <span className="mg-mono text-base sm:text-lg font-bold text-emerald-400 tabular-nums block mt-0.5">
                ${collectedAmount.toFixed(2)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLedgerFilter("unpaid");
                setFieldView("ledger");
              }}
              className="p-3 text-left hover:bg-[#F4F2EC]/5 transition"
            >
              <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F2EC]/65 block">
                Unpaid Due
              </span>
              <span className="mg-mono text-base sm:text-lg font-bold text-[#FF4D00] tabular-nums block mt-0.5">
                ${unpaidBalanceAmount.toFixed(2)}
              </span>
            </button>
            <div className="p-3 text-left">
              <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F2EC]/65 block">
                Markup Profit
              </span>
              <span className="mg-mono text-base sm:text-lg font-bold text-[#F4F2EC] tabular-nums block mt-0.5">
                +${totalMarginCaptured.toFixed(0)}
              </span>
            </div>
          </div>
        </section>

        {/* Field Workspace Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setFieldView("terminal")}
            className={`mg-display h-11 px-3 rounded-xl border-2 border-[#111111] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition ${
              fieldView === "terminal"
                ? "bg-[#111111] text-[#F4F2EC] shadow-[3px_3px_0px_#FF4D00]"
                : "bg-white text-[#111111] hover:bg-[#111111]/5"
            }`}
          >
            <Plus className="w-4 h-4 text-[#FF4D00]" />
            {t.newVariationBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              fetchOrdersLedger(companyName);
              setFieldView("ledger");
            }}
            className={`mg-display h-11 px-3 rounded-xl border-2 border-[#111111] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition ${
              fieldView === "ledger"
                ? "bg-[#111111] text-[#F4F2EC] shadow-[3px_3px_0px_#FF4D00]"
                : "bg-white text-[#111111] hover:bg-[#111111]/5"
            }`}
          >
            <Banknote className="w-4 h-4 text-[#FF4D00]" />
            Collect / Ledger
            {unpaidOrdersCount > 0 && (
              <span className="mg-mono px-1.5 py-0.5 rounded bg-[#FF4D00] text-white text-[10px] font-bold">
                {unpaidOrdersCount}
              </span>
            )}
          </button>
        </div>

        {fieldView === "ledger" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 bg-white p-2 rounded-xl border-2 border-[#111111]">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "all", label: `All (${orders.length})` },
                    { id: "unpaid", label: `Unpaid (${unpaidOrdersCount})` },
                    { id: "paid", label: `Paid (${orders.length - unpaidOrdersCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLedgerFilter(tab.id)}
                    className={`mg-mono px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase transition ${
                      ledgerFilter === tab.id
                        ? "bg-[#111111] text-[#F4F2EC]"
                        : "text-[#111111]/70 hover:text-[#111111]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="mg-mono px-2.5 py-1.5 rounded-lg bg-[#F4F2EC] hover:bg-[#FF4D00] hover:text-white text-[#111111] border border-[#111111] text-[11px] font-bold uppercase inline-flex items-center gap-1 transition"
              >
                <Download className="w-3.5 h-3.5" />
                {isPro ? "CSV" : "CSV · PRO"}
              </button>
            </div>

            {isLoadingOrders ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 text-[#FF4D00] animate-spin" />
              </div>
            ) : filteredLedgerOrders.length === 0 ? (
              <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 text-center space-y-2 shadow-[4px_4px_0px_#111111]">
                <p className="mg-display font-extrabold text-base uppercase text-[#111111]">
                  {t.historyEmptyTitle}
                </p>
                <p className="text-xs text-[#111111]/70">{t.historyEmptySub}</p>
                <button
                  type="button"
                  onClick={() => setFieldView("terminal")}
                  className="mg-display mt-2 px-4 py-2.5 rounded-lg bg-[#FF4D00] text-white text-xs font-extrabold uppercase tracking-wider border border-[#111111]"
                >
                  + {t.newVariationBtn}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredLedgerOrders.map((ord) => {
                  const isPaid = ord.status === "paid";
                  const formattedDate = ord.created_at
                    ? new Date(ord.created_at).toLocaleDateString(
                        lang === "ES" ? "es-US" : "en-US",
                        { month: "short", day: "numeric" }
                      )
                    : "";
                  return (
                    <div
                      key={ord.order_id}
                      className="bg-white border-2 border-[#111111] rounded-xl p-3.5 space-y-2.5 shadow-[3px_3px_0px_#111111]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="mg-mono text-xs font-bold text-[#111111]">
                            #{ord.order_id}
                          </span>
                          {formattedDate && (
                            <span className="mg-mono text-[11px] text-[#111111]/55">
                              {formattedDate}
                            </span>
                          )}
                          {ord.client_name && (
                            <span className="text-[11px] font-semibold text-[#111111]/75 truncate">
                              // {ord.client_name}
                            </span>
                          )}
                        </div>
                        <span
                          className={`mg-mono inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border shrink-0 ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-900 border-emerald-700"
                              : "bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]"
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {isPaid ? t.statusPaid : t.statusUnpaid}
                        </span>
                      </div>
                      <p className="text-xs text-[#111111]/85 line-clamp-2">{ord.scope}</p>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#111111]/10">
                        <span className="mg-mono text-lg font-extrabold text-[#111111] tabular-nums">
                          ${Number(ord.total || 0).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-2">
                          {ord.payment_url && !isPaid && (
                            <a
                              href={ord.payment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mg-mono px-3 py-1.5 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-bold inline-flex items-center gap-1 border border-[#111111]"
                            >
                              {t.reopenPayLinkBtn}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkOrderPaid(ord.order_id)}
                              className="mg-mono px-3 py-1.5 rounded-lg bg-[#111111] text-[#F4F2EC] text-[11px] font-bold hover:bg-[#FF4D00] transition"
                            >
                              {t.markPaidBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : isConfirmed ? (
          <div className="space-y-4">
            {/* Approved & Locked Confirmation Strip */}
            <div className="bg-[#111111] text-[#F4F2EC] border-2 border-[#111111] rounded-xl p-4 flex items-center justify-between gap-3 shadow-[4px_4px_0px_#FF4D00]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#FF4D00] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mg-display font-extrabold text-sm text-[#F4F2EC] uppercase truncate">
                      {t.confirmedTitle}
                    </span>
                    <span className="mg-mono px-2 py-0.5 rounded bg-[#F4F2EC] text-[#111111] text-[10px] font-bold">
                      #{orderId}
                    </span>
                  </div>
                  <p className="text-xs text-[#F4F2EC]/75 truncate">
                    {emailStatus === "sent" ? t.emailSentBadge : t.confirmedSub}
                    {clientName ? ` // ${clientName}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadPdf}
                aria-label={t.downloadPdfBtn}
                className="mg-mono h-10 px-3 rounded-lg bg-[#F4F2EC] text-[#111111] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#FF4D00] hover:text-white active:scale-95 transition shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </button>
            </div>

            {/* Final Page: Onsite Payment Card */}
            <div className="bg-white text-[#111111] rounded-xl p-6 border-2 border-[#111111] shadow-[6px_6px_0px_#111111] space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="mg-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D00] block">
                    // {companyName}
                  </span>
                  <h1 className="mg-display text-2xl font-extrabold tracking-tight text-[#111111] uppercase mt-0.5">
                    {t.onsitePayTitle}
                  </h1>
                  <p className="text-xs text-[#111111]/70 mt-0.5">{t.onsitePaySub}</p>
                </div>
                {onsitePaidInfo && (
                  <span className="mg-mono inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-700 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.paidOnsiteBadge}
                  </span>
                )}
              </div>

              {/* Labor Only vs Full Order Switcher (when materials are included) */}
              {hours > 0 && materialsCost > 0 && !onsitePaidInfo && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F4F2EC] border border-[#111111]">
                  <button
                    type="button"
                    onClick={() => setPayScope("labor")}
                    className={`py-2.5 px-3 rounded-md text-xs font-bold transition flex flex-col items-center ${
                      effectivePayScope === "labor"
                        ? "bg-[#111111] text-[#F4F2EC]"
                        : "text-[#111111]/75 hover:text-[#111111]"
                    }`}
                  >
                    <span className="uppercase tracking-wide">{t.payScopeLaborBtn}</span>
                    <span
                      className={`mg-mono text-[11px] tabular-nums mt-0.5 ${
                        effectivePayScope === "labor" ? "text-[#FF4D00]" : "text-[#111111]/60"
                      }`}
                    >
                      ${laborTotalWithTax.toFixed(2)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayScope("full")}
                    className={`py-2.5 px-3 rounded-md text-xs font-bold transition flex flex-col items-center ${
                      effectivePayScope === "full"
                        ? "bg-[#111111] text-[#F4F2EC]"
                        : "text-[#111111]/75 hover:text-[#111111]"
                    }`}
                  >
                    <span className="uppercase tracking-wide">{t.payScopeFullBtn}</span>
                    <span
                      className={`mg-mono text-[11px] tabular-nums mt-0.5 ${
                        effectivePayScope === "full" ? "text-[#FF4D00]" : "text-[#111111]/60"
                      }`}
                    >
                      ${finalTotal.toFixed(2)}
                    </span>
                  </button>
                </div>
              )}

              {/* Amount Due Breakdown */}
              <div className="bg-[#111111] text-[#F4F2EC] rounded-xl p-5 space-y-3 border border-[#111111]">
                <div className="flex items-baseline justify-between">
                  <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#F4F2EC]/70">
                    {effectivePayScope === "labor" ? t.laborBreakdownLabel : t.totalLabel}
                  </span>
                  <span className="mg-mono text-4xl font-bold tabular-nums text-[#FF4D00]">
                    ${amountDueOnsite.toFixed(2)}
                  </span>
                </div>
                <div className="border-t border-[#F4F2EC]/15 pt-2.5 space-y-1.5 text-xs text-[#F4F2EC]/80">
                  <div className="flex justify-between">
                    <span>
                      {t.laborBreakdownLabel} ({hours} {t.hoursUnit} × ${hourlyRate}/hr)
                    </span>
                    <span className="mg-mono tabular-nums font-semibold text-[#F4F2EC]">
                      ${laborTotal.toFixed(2)}
                    </span>
                  </div>
                  {effectivePayScope === "full" && materialsCost > 0 && (
                    <div className="flex justify-between">
                      <span>{t.materialsBreakdownLabel}</span>
                      <span className="mg-mono tabular-nums font-semibold text-[#F4F2EC]">
                        ${markedUpMaterials.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>
                      {t.taxLabel} ({taxPct}%)
                    </span>
                    <span className="mg-mono tabular-nums font-semibold text-[#F4F2EC]">
                      ${activePayTax.toFixed(2)}
                    </span>
                  </div>
                </div>
                {effectivePayScope === "labor" && remainingMaterialsBalance > 0 && (
                  <p className="mg-mono text-[11px] text-[#FF4D00] pt-1">
                    {t.remainingMaterialsNote.replace("{amount}", remainingMaterialsBalance.toFixed(2))}
                  </p>
                )}
              </div>

              {onsitePaidInfo ? (
                <div className="bg-emerald-50 border-2 border-emerald-700 rounded-xl p-5 text-center space-y-2">
                  <div className="w-12 h-12 rounded-lg bg-emerald-700 text-white mx-auto flex items-center justify-center">
                    <Check className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <h2 className="mg-display text-lg font-extrabold text-emerald-950 uppercase">
                    {t.paidOnsiteBadge}
                  </h2>
                  <p className="mg-mono text-xs font-semibold text-emerald-900">
                    ${onsitePaidInfo.amount.toFixed(2)} // {t.paidViaLabel} {onsitePaidInfo.method} (
                    {onsitePaidInfo.paidAt})
                  </p>
                </div>
              ) : (
                <>
                  {/* Instant Digital Checkout (Stripe / Venmo / Cash App) */}
                  <div className="space-y-2.5">
                    <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/70 block">
                      // {t.instantDigitalPayLabel}
                    </span>
                    <button
                      type="button"
                      disabled={isGeneratingStripeLink}
                      onClick={handleOpenStripeCheckout}
                      className="mg-display w-full h-14 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-extrabold uppercase tracking-wide text-sm flex items-center justify-center gap-2 border-2 border-[#111111] shadow-[3px_3px_0px_#111111] active:translate-y-0.5 transition"
                    >
                      {isGeneratingStripeLink ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <CreditCard className="w-5 h-5" />
                      )}
                      {t.payOnlineBtn} (${amountDueOnsite.toFixed(2)})
                      <ExternalLink className="w-4 h-4" />
                    </button>

                    {venmoPayUrl || cashAppPayUrl ? (
                      <div className="grid grid-cols-2 gap-2">
                        {venmoPayUrl && (
                          <a
                            href={venmoPayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-12 rounded-lg bg-[#008CFF] text-white border border-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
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
                            className="h-12 rounded-lg bg-[#00D632] text-[#111111] border border-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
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
                        className="mg-mono w-full py-2 text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                      >
                        {t.setupPayoutsHint}
                      </button>
                    )}
                  </div>

                  {/* Direct Onsite Payment Confirmation (Zelle / Check / Cash / Card Reader) */}
                  <div className="border-t-2 border-[#111111]/15 pt-4 space-y-3">
                    <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-[#FF4D00]" />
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
                          className={`h-10 px-2 rounded-lg text-xs font-bold border transition ${
                            selectedOnsiteMethod === m.id
                              ? "bg-[#111111] text-[#F4F2EC] border-[#111111]"
                              : "bg-[#F4F2EC] text-[#111111] border-[#111111]/30 hover:border-[#111111]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleConfirmOnsitePayment}
                      className="group mg-display w-full h-14 rounded-lg bg-[#111111] hover:bg-[#FF4D00] text-[#F4F2EC] font-extrabold uppercase tracking-wide text-sm flex items-center justify-center gap-2.5 border-2 border-[#111111] shadow-[3px_3px_0px_#FF4D00] hover:shadow-[3px_3px_0px_#111111] transition active:translate-y-0.5"
                    >
                      <Banknote className="w-6 h-6 shrink-0 text-[#FF4D00] group-hover:text-white transition-colors" />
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
                  className="h-12 rounded-lg bg-[#F4F2EC] hover:bg-[#111111] hover:text-[#F4F2EC] text-[#111111] border border-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-4 h-4" />
                  {t.downloadPdfBtn}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-12 rounded-lg bg-[#F4F2EC] hover:bg-[#111111] hover:text-[#F4F2EC] text-[#111111] border border-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 transition"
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
                  <span className="mg-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D00]">
                    // SPEC 01
                  </span>
                  <h1 className="mg-display text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                    {t.step1Title}
                  </h1>
                  <p className="text-[#111111]/75 text-sm mt-1">{t.step1Sub}</p>
                </div>
                <div className="flex flex-col items-center justify-center py-3 select-none">
                  <div className="relative flex items-center justify-center">
                    {isListening && (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-2xl bg-[#FF4D00]/35 animate-ping"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -inset-3 rounded-3xl border-2 border-[#FF4D00] animate-pulse"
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
                      className={`relative z-10 w-32 h-32 rounded-2xl flex items-center justify-center touch-none transition-all duration-150 ease-out border-2 ${
                        isListening
                          ? "scale-95 bg-[#111111] border-[#FF4D00] shadow-[0_0_0_6px_rgba(255,77,0,0.25)]"
                          : "scale-100 bg-white border-[#111111] shadow-[6px_6px_0px_#111111] hover:shadow-[8px_8px_0px_#FF4D00] active:translate-y-0.5"
                      }`}
                    >
                      <MarginGuardLogoMark
                        tracing={isListening}
                        className={`w-20 h-20 transition-transform duration-150 ${
                          isListening ? "scale-105" : "scale-100"
                        }`}
                      />
                    </button>
                  </div>
                  <span
                    className={`mg-mono mt-3.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                      isListening ? "text-[#FF4D00] animate-pulse" : "text-[#111111]"
                    }`}
                  >
                    {isListening ? t.listeningBtn : t.speakBtn}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {presetScopes.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setScope((prev) => (prev ? `${prev} ${preset.text}` : preset.text))
                      }
                      className="h-14 px-3.5 rounded-lg bg-white text-[#111111] border border-[#111111] shadow-[3px_3px_0px_#111111] font-bold text-sm hover:bg-[#111111] hover:text-[#F4F2EC] active:translate-y-0.5 transition text-left flex items-center justify-between"
                    >
                      <span>+ {preset.label}</span>
                    </button>
                  ))}
                </div>
                <div className="bg-white text-[#111111] rounded-xl p-4 border-2 border-[#111111] shadow-[4px_4px_0px_#111111] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 flex items-center gap-1.5">
                      {t.scopeDetailsLabel}
                      {isTranslating && <Loader2 className="w-3.5 h-3.5 text-[#FF4D00] animate-spin" />}
                    </label>
                    <div className="flex items-center gap-2.5">
                      {displayedScope.length > 0 && (
                        <button
                          type="button"
                          disabled={isTranslating}
                          onClick={handleTranslateNow}
                          className="mg-mono inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1D4ED8]/10 text-[#1D4ED8] border border-[#1D4ED8]/40 text-xs font-bold hover:bg-[#1D4ED8] hover:text-white transition"
                        >
                          <Languages className="w-3 h-3" />
                          {t.translateNowBtn}
                        </button>
                      )}
                      <span className="mg-mono text-xs text-[#111111]/55 tabular-nums">
                        {displayedScope.length} {t.charsLabel}
                      </span>
                      {displayedScope.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setScope("");
                            setInterimText("");
                          }}
                          className="mg-mono text-xs font-bold text-[#FF4D00] hover:underline"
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
                    className={`w-full text-base text-[#111111] placeholder:text-[#111111]/40 bg-[#F4F2EC]/50 rounded-lg p-3.5 border border-[#111111]/35 focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00] resize-none transition-opacity ${
                      isTranslating ? "opacity-60" : "opacity-100"
                    }`}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <span className="mg-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D00]">
                    // SPEC 02
                  </span>
                  <h1 className="mg-display text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                    {t.step2Title}
                  </h1>
                  <p className="text-[#111111]/75 text-sm mt-1">{t.step2Sub}</p>
                </div>
                {photoDataUrl ? (
                  <div className="bg-white text-[#111111] rounded-xl p-3 border-2 border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3">
                    <img
                      src={photoDataUrl}
                      alt={t.siteEvidenceAlt}
                      className="w-full h-64 object-cover rounded-lg border border-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(null)}
                      className="w-full h-12 rounded-lg bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#FF4D00] hover:text-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t.retakePhotoBtn}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="w-full h-56 rounded-xl bg-white text-[#111111] border-2 border-dashed border-[#111111] flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-solid hover:shadow-[4px_4px_0px_#FF4D00] transition">
                      <div className="w-14 h-14 rounded-lg bg-[#111111] text-[#FF4D00] flex items-center justify-center">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="text-center">
                        <p className="mg-display font-extrabold text-[#111111] text-base uppercase">
                          {t.uploadPhotoTitle}
                        </p>
                        <p className="text-xs text-[#111111]/65 mt-0.5">{t.uploadPhotoSub}</p>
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
                      className="w-full h-12 rounded-lg bg-white text-[#111111] border border-[#111111] shadow-[3px_3px_0px_#111111] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#111111] hover:text-[#F4F2EC] transition"
                    >
                      <ImageIcon className="w-4 h-4 text-[#1D4ED8]" />
                      {t.samplePhotoBtn}
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <span className="mg-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D00]">
                    // SPEC 03
                  </span>
                  <h1 className="mg-display text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                    {t.step3Title}
                  </h1>
                  <p className="text-[#111111]/75 text-sm mt-1">
                    {t.step3Sub.replace("{markup}", String(markupPct)).replace("{tax}", String(taxPct))}
                  </p>
                </div>
                <div className="bg-white text-[#111111] rounded-xl p-5 border-2 border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="mg-mono text-xs font-bold uppercase tracking-wide text-[#111111]/75">
                      {t.extraLaborLabel}
                    </span>
                    <span className="mg-mono text-xs font-semibold text-[#1D4ED8]">
                      @ ${hourlyRate}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(0, h - 0.5))}
                      className="w-16 h-16 rounded-lg bg-[#F4F2EC] border border-[#111111] text-[#111111] text-3xl font-bold active:scale-95 transition"
                    >
                      -
                    </button>
                    <div className="text-center">
                      <div className="mg-mono text-4xl font-bold tabular-nums text-[#111111]">
                        {hours}
                      </div>
                      <div className="mg-mono text-xs text-[#111111]/65 font-semibold uppercase">
                        {t.hoursUnit}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 0.5)}
                      className="w-16 h-16 rounded-lg bg-[#111111] text-[#F4F2EC] text-3xl font-bold hover:bg-[#FF4D00] active:scale-95 transition"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="bg-white text-[#111111] rounded-xl p-5 border-2 border-[#111111] shadow-[4px_4px_0px_#111111] space-y-3">
                  <label className="mg-mono text-xs font-bold uppercase tracking-wide text-[#111111]/75 block">
                    {t.materialCostLabel}
                  </label>
                  <div className="relative">
                    <span className="mg-mono absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-[#111111]/45">
                      $
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={materialsCost}
                      onChange={(e) => setMaterialsCost(Math.max(0, Number(e.target.value)))}
                      className="mg-mono w-full h-16 pl-10 pr-4 text-3xl font-bold tabular-nums bg-[#F4F2EC]/50 text-[#111111] border border-[#111111] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setMaterialsCost((m) => m + amt)}
                        className="mg-mono flex-1 h-11 rounded-lg bg-[#F4F2EC] border border-[#111111] text-[#111111] font-bold text-sm hover:bg-[#111111] hover:text-[#F4F2EC] active:scale-95 transition"
                      >
                        +${amt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-[#111111] text-[#F4F2EC] border-2 border-[#111111] rounded-xl p-5 shadow-[4px_4px_0px_#FF4D00] space-y-2">
                  <div className="flex justify-between items-center text-xs uppercase tracking-wider font-semibold">
                    <span className="mg-mono text-[#F4F2EC]/70">{t.clientQuoteLabel}</span>
                    <span className="mg-mono px-2 py-0.5 rounded bg-[#1D4ED8] text-white font-bold">
                      {t.silentMarkupBadge.replace("{amount}", silentMarkupProfit.toFixed(0))}
                    </span>
                  </div>
                  <div className="mg-mono text-4xl font-bold tabular-nums text-[#FF4D00]">
                    ${finalTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white text-[#111111] rounded-xl border-2 border-[#111111] shadow-[6px_6px_0px_#111111] overflow-hidden">
                <div className="bg-[#111111] text-[#F4F2EC] px-5 py-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MarginGuardLogoMark inverted className="w-5 h-5 shrink-0" />
                    <span className="mg-display font-extrabold text-sm tracking-wide uppercase truncate">
                      {companyName || "Margin Guarda"}
                    </span>
                  </div>
                  {userName && (
                    <span className="mg-mono text-[11px] text-[#F4F2EC]/75 shrink-0">
                      {t.preparedByLabel}: <strong className="text-[#FF4D00]">{userName}</strong>
                    </span>
                  )}
                </div>
                <div className="p-5 border-b border-dashed border-[#111111]/40 flex justify-between items-start">
                  <div>
                    <h1 className="mg-display text-xl font-extrabold text-[#111111] uppercase">
                      {t.workOrderTitle}
                    </h1>
                    <p className="text-xs text-[#111111]/65 mt-0.5">{t.workOrderSub}</p>
                  </div>
                  <div className="text-right">
                    <span className="mg-mono text-[10px] uppercase tracking-wider text-[#111111]/55 font-bold block">
                      {t.dateLabel}
                    </span>
                    <span className="mg-mono text-sm font-bold text-[#111111]">{todayFormatted}</span>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 flex items-center gap-1.5">
                        {t.scopeHeading}
                        {isTranslating && <Loader2 className="w-3.5 h-3.5 text-[#FF4D00] animate-spin" />}
                      </span>
                      {!isEditingReceiptScope && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftReceiptScope(scope);
                            setIsEditingReceiptScope(true);
                          }}
                          className="mg-mono inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F4F2EC] border border-[#111111] text-[#111111] text-xs font-bold hover:bg-[#111111] hover:text-[#F4F2EC]"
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
                          className="w-full p-3 text-sm bg-white text-[#111111] border border-[#111111] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingReceiptScope(false)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#F4F2EC] border border-[#111111] text-[#111111]"
                          >
                            {t.cancelBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScope(draftReceiptScope);
                              setIsEditingReceiptScope(false);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#111111] text-[#F4F2EC]"
                          >
                            {t.saveBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`text-base text-[#111111] leading-relaxed bg-[#F4F2EC] p-3.5 rounded-lg border border-[#111111]/30 transition-opacity ${
                          isTranslating ? "opacity-60" : "opacity-100"
                        }`}
                      >
                        {scope}
                      </p>
                    )}
                  </div>
                  {photoDataUrl && (
                    <div className="space-y-1.5">
                      <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 block">
                        {t.photoHeading}
                      </span>
                      <img
                        src={photoDataUrl}
                        alt={t.workEvidenceAlt}
                        className="w-full h-40 object-cover rounded-lg border border-[#111111]"
                      />
                    </div>
                  )}
                  <div className="border-t border-b border-dashed border-[#111111]/40 py-4 space-y-2">
                    <div className="flex justify-between text-sm text-[#111111]/75">
                      <span>{t.subtotalLabel}</span>
                      <span className="mg-mono tabular-nums font-semibold">
                        ${clientSubtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-[#111111]/75">
                      <span>{t.taxLabel}</span>
                      <span className="mg-mono tabular-nums font-semibold">
                        ${taxAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="mg-display font-extrabold text-[#111111] text-base uppercase">
                        {t.totalLabel}
                      </span>
                      <span className="mg-mono text-3xl font-bold tabular-nums text-[#111111]">
                        ${finalTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 block">
                        {t.clientNameLabel}
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder={t.clientNamePlaceholder}
                        className="w-full h-12 px-3.5 rounded-lg bg-[#F4F2EC]/50 text-[#111111] border border-[#111111]/40 text-sm focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00]"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <label className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75 block">
                            {t.emailLabel} <span className="text-[#FF4D00]">*</span>
                          </label>
                          {!hasValidClientEmail && (
                            <span className="mg-mono px-2 py-0.5 rounded bg-[#FF4D00]/10 text-[#FF4D00] border border-[#FF4D00] text-[10px] font-bold uppercase tracking-wide">
                              {t.emailRequiredTag}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setClientEmails((prev) => [...prev, ""])}
                          className="mg-mono inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#111111] text-[#F4F2EC] text-xs font-bold hover:bg-[#FF4D00] transition"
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
                              required={idx === 0}
                              value={emailVal}
                              onChange={(e) => {
                                const next = [...clientEmails];
                                next[idx] = e.target.value;
                                setClientEmails(next);
                              }}
                              placeholder={
                                idx === 0 ? t.emailPlaceholder : t.additionalEmailPlaceholder
                              }
                              className={`flex-1 h-12 px-3.5 rounded-lg bg-[#F4F2EC]/50 text-[#111111] border text-sm focus:bg-white focus:outline-none focus:border-[#111111] focus:ring-2 focus:ring-[#FF4D00] ${
                                idx === 0 && hasSignature && !hasValidClientEmail
                                  ? "border-[#FF4D00] ring-2 ring-[#FF4D00]/25"
                                  : "border-[#111111]/40"
                              }`}
                            />
                            {clientEmails.length > 1 && (
                              <button
                                type="button"
                                aria-label="Remove email"
                                onClick={() =>
                                  setClientEmails((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="w-11 h-12 rounded-lg bg-[#F4F2EC] border border-[#111111]/30 text-[#111111] hover:bg-[#FF4D00] hover:text-white flex items-center justify-center shrink-0 transition"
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
                      <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111]/75">
                        {t.signHeading}
                      </span>
                      {hasSignature && (
                        <button
                          type="button"
                          onClick={clearSignature}
                          className="mg-mono text-xs font-bold text-[#FF4D00] hover:underline"
                        >
                          {t.clearBtn}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#111111]/65 leading-snug">
                      {t.signNotice.replace("{company}", companyName || "the contractor")}
                    </p>
                    <div className="relative h-40 w-full rounded-lg bg-[#F4F2EC]/40 border-2 border-[#111111] overflow-hidden touch-none">
                      {!hasSignature && (
                        <span className="mg-mono pointer-events-none absolute inset-0 flex items-center justify-center text-xs uppercase tracking-wider text-[#111111]/40">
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

      {fieldView === "terminal" && !isConfirmed && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-[#F4F2EC]/95 backdrop-blur-md border-t-2 border-[#111111] px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="h-14 px-5 rounded-lg bg-white border border-[#111111] text-[#111111] font-bold text-base flex items-center justify-center gap-1 hover:bg-[#111111] hover:text-[#F4F2EC] active:scale-95 transition"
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
                className="mg-display flex-1 h-14 rounded-lg bg-[#111111] hover:bg-[#FF4D00] disabled:bg-[#111111]/25 text-[#F4F2EC] font-extrabold uppercase tracking-wide text-base flex items-center justify-center gap-2 transition active:translate-y-0.5"
              >
                {step === 1 && t.nextStep1Btn}
                {step === 2 && (photoDataUrl ? t.nextStep2PhotoBtn : t.nextStep2SkipBtn)}
                {step === 3 && t.nextStep3Btn}
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canApprove || isSubmitting}
                onClick={handleApproveAndSign}
                className={`mg-display flex-1 h-14 rounded-lg font-extrabold uppercase tracking-wide text-base flex items-center justify-center gap-2 border-2 border-[#111111] transition active:translate-y-0.5 ${
                  canApprove
                    ? "bg-[#FF4D00] text-white hover:bg-[#E04400] shadow-[3px_3px_0px_#111111]"
                    : "bg-[#111111]/15 border-[#111111]/20 text-[#111111]/40 cursor-not-allowed"
                }`}
              >
                <Check className="w-5 h-5" />
                {isSubmitting ? t.approvingBtn : t.approveBtn}
              </button>
            )}
          </div>
        </div>
      )}

      {showHistory && (
        <div className="fixed inset-0 z-50 bg-[#111111]/75 backdrop-blur-xs flex items-end justify-center overflow-y-auto">
          <div className="bg-[#F4F2EC] text-[#111111] w-full max-w-lg rounded-t-2xl border-t-2 border-x-2 border-[#111111] p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="mg-display text-lg font-extrabold text-[#111111] uppercase">
                    {t.historyTitle}
                  </h2>
                  <span className="mg-mono inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1D4ED8]/10 text-[#1D4ED8] border border-[#1D4ED8]/40 text-[10px] font-bold">
                    <Cloud className="w-3 h-3" />
                    {ledgerSource === "supabase" ? t.cloudSyncedBadge : t.localCacheBadge}
                  </span>
                </div>
                <p className="text-xs text-[#111111]/70">{t.historySub}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="w-9 h-9 rounded-lg bg-white border border-[#111111] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F2EC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="bg-[#111111] text-[#F4F2EC] rounded-xl p-3.5 border border-[#111111]">
                <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F2EC]/70 block">
                  {t.totalProtectedLabel}
                </span>
                <span className="mg-mono text-xl font-bold text-[#FF4D00] tabular-nums">
                  ${totalProtectedAmount.toFixed(2)}
                </span>
              </div>
              <div className="bg-white text-[#111111] rounded-xl p-3.5 border-2 border-[#111111]">
                <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]/65 block">
                  {t.unpaidBalanceLabel}
                </span>
                <span className="mg-mono text-xl font-bold text-[#111111] tabular-nums">
                  ${unpaidBalanceAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {isLoadingOrders ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-6 h-6 text-[#FF4D00] animate-spin" />
                </div>
              ) : orders.length === 0 ? (
                <div className="py-10 text-center space-y-1.5 bg-white rounded-xl border border-[#111111] p-4">
                  <p className="mg-display font-bold text-sm text-[#111111] uppercase">
                    {t.historyEmptyTitle}
                  </p>
                  <p className="text-xs text-[#111111]/65">{t.historyEmptySub}</p>
                </div>
              ) : (
                orders.map((ord) => {
                  const isPaid = ord.status === "paid";
                  const formattedDate = ord.created_at
                    ? new Date(ord.created_at).toLocaleDateString(
                        lang === "ES" ? "es-US" : "en-US",
                        { month: "short", day: "numeric" }
                      )
                    : "";
                  return (
                    <div
                      key={ord.order_id}
                      className="bg-white border border-[#111111] rounded-xl p-3.5 space-y-2 shadow-[2px_2px_0px_#111111]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="mg-mono text-xs font-bold text-[#111111]">
                            #{ord.order_id}
                          </span>
                          {formattedDate && (
                            <span className="mg-mono text-[11px] text-[#111111]/55">
                              {formattedDate}
                            </span>
                          )}
                          {ord.client_name && (
                            <span className="text-[11px] font-semibold text-[#111111]/75 truncate max-w-[110px]">
                              // {ord.client_name}
                            </span>
                          )}
                        </div>
                        <span
                          className={`mg-mono inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-900 border-emerald-700"
                              : "bg-[#FF4D00]/10 text-[#FF4D00] border-[#FF4D00]"
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {isPaid ? t.statusPaid : t.statusUnpaid}
                        </span>
                      </div>
                      <p className="text-xs text-[#111111]/85 line-clamp-2">{ord.scope}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="mg-mono text-base font-bold text-[#111111] tabular-nums">
                          ${Number(ord.total || 0).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-2">
                          {ord.payment_url && !isPaid && (
                            <a
                              href={ord.payment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mg-mono px-2.5 py-1 rounded bg-[#1D4ED8] text-white text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              {t.reopenPayLinkBtn}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkOrderPaid(ord.order_id)}
                              className="mg-mono px-2.5 py-1 rounded bg-[#111111] text-[#F4F2EC] text-[11px] font-bold hover:bg-[#FF4D00] transition"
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
        <div className="fixed inset-0 z-50 bg-[#111111]/75 backdrop-blur-xs flex items-end justify-center overflow-y-auto">
          <div className="bg-[#F4F2EC] text-[#111111] w-full max-w-lg rounded-t-2xl border-t-2 border-x-2 border-[#111111] p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="mg-display text-lg font-extrabold text-[#111111] uppercase">
                  {t.settingsTitle}
                </h2>
                <p className="text-xs text-[#111111]/70">{t.settingsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  persistProfile();
                  setShowSettings(false);
                }}
                className="w-9 h-9 rounded-lg bg-white border border-[#111111] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F2EC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                  {t.companyNameLabel}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm font-bold"
                />
              </div>
              <div>
                <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                  {t.userNameLabel}
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm font-bold"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                  {t.rateLabel}
                </label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="mg-mono w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] font-bold"
                />
              </div>
              <div>
                <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                  {t.markupLabel}
                </label>
                <input
                  type="number"
                  value={markupPct}
                  onChange={(e) => setMarkupPct(Number(e.target.value))}
                  className="mg-mono w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] font-bold"
                />
              </div>
              <div>
                <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                  {t.taxPctLabel}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Number(e.target.value))}
                  className="mg-mono w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] font-bold"
                />
              </div>
            </div>
            <div>
              <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                {t.dialectSettingLabel}
              </label>
              <select
                value={dialect}
                onChange={(e) => handleDialectChange(e.target.value as SpanishDialect)}
                className="w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm font-bold"
              >
                {SPANISH_DIALECTS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.fullLabel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                {t.officeEmailLabel}
              </label>
              <input
                type="email"
                value={contractorEmail}
                onChange={(e) => setContractorEmail(e.target.value)}
                placeholder={t.officeEmailPlaceholder}
                className="w-full h-11 px-3.5 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm"
              />
            </div>
            <div className="border-t-2 border-[#111111]/15 pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="mg-mono text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  {t.payoutSectionTitle}
                </span>
                {stripeAccountId && (
                  <span className="mg-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-700 text-[11px] font-bold">
                    {t.stripeConnectedBadge}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={isConnectingStripe}
                onClick={handleConnectStripe}
                className="w-full h-11 px-3 rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white border border-[#111111] font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                {isConnectingStripe ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                {t.stripeConnectBtn}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                    {t.venmoHandleLabel}
                  </label>
                  <input
                    type="text"
                    value={venmoHandle}
                    onChange={(e) => setVenmoHandle(e.target.value)}
                    placeholder={t.venmoHandlePlaceholder}
                    className="w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm"
                  />
                </div>
                <div>
                  <label className="mg-mono text-xs font-bold text-[#111111]/75 block mb-1">
                    {t.cashAppTagLabel}
                  </label>
                  <input
                    type="text"
                    value={cashAppTag}
                    onChange={(e) => setCashAppTag(e.target.value)}
                    placeholder={t.cashAppTagPlaceholder}
                    className="w-full h-11 px-3 rounded-lg bg-white text-[#111111] border border-[#111111] text-sm"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  persistProfile();
                  setShowSettings(false);
                }}
                className="mg-display w-full h-13 rounded-lg bg-[#111111] hover:bg-[#FF4D00] text-[#F4F2EC] font-extrabold uppercase tracking-wide transition"
              >
                {t.saveDefaultsBtn}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full h-11 rounded-lg bg-white border border-[#111111] text-[#111111] font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F2EC] transition"
              >
                <LogOut className="w-4 h-4" />
                {t.switchProfileBtn}
              </button>
              <div className="p-3 rounded-xl bg-white border-2 border-[#111111] flex items-center justify-between gap-2">
                <div>
                  <span className="mg-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]/65 block">
                    Financial Account Tier
                  </span>
                  <span className="mg-display text-sm font-extrabold uppercase text-[#111111]">
                    {isPro
                      ? "Margin Guarda Pro (0% Platform Fee)"
                      : `Starter Field Plan (Unlimited Orders · ${PLATFORM_FEE_PCT}% Fee)`}
                  </span>
                </div>
                {!isPro && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettings(false);
                      setShowProModal(true);
                    }}
                    className="mg-display px-3 py-2 rounded-lg bg-[#FF4D00] text-white text-xs font-extrabold uppercase tracking-wider border border-[#111111]"
                  >
                    0% Fee ({PRO_PRICE_LABEL})
                  </button>
                )}
              </div>
              <p className="mg-mono text-center text-[11px] font-bold tracking-wider uppercase text-[#111111]/55 pt-1">
                MARGIN GUARDA V3 // FINANCIAL FIELD TERMINAL
              </p>
            </div>
          </div>
        </div>
      )}

      {showProModal && (
        <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#F4F2EC] text-[#111111] w-full max-w-md rounded-2xl border-2 border-[#111111] shadow-[8px_8px_0px_#FF4D00] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mg-mono px-2 py-0.5 rounded bg-[#FF4D00] text-white text-[10px] font-bold uppercase tracking-widest">
                  // ZERO PLATFORM FEE UPGRADE
                </span>
                <h2 className="mg-display text-2xl font-extrabold text-[#111111] uppercase mt-2 leading-tight">
                  Margin Guarda Pro Financial Suite
                </h2>
                <p className="text-sm text-[#111111]/75 mt-1">
                  Starter is always unlimited. Upgrade to Pro to drop your Stripe platform fee from {PLATFORM_FEE_PCT}% to 0% and unlock 1-click accounting CSV exports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProModal(false)}
                className="w-9 h-9 rounded-lg bg-white border border-[#111111] text-[#111111] flex items-center justify-center shrink-0 hover:bg-[#111111] hover:text-[#F4F2EC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white rounded-xl border-2 border-[#111111] p-4 space-y-2.5">
              <div className="flex items-baseline justify-between border-b border-[#111111]/15 pb-2.5">
                <span className="mg-display font-extrabold uppercase text-base">
                  Pro Contractor Suite
                </span>
                <span className="mg-mono text-xl font-extrabold text-[#FF4D00]">
                  {PRO_PRICE_LABEL}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs font-medium text-[#111111]/85">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>0% Margin Guarda platform fee on all Stripe payment links</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>1-click CSV accounting & tax export from your field ledger</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Unlimited change orders, signatures, PDFs & cloud sync</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#FF4D00] shrink-0" />
                  <span>Instant Stripe, Venmo, Cash App & onsite cash/check collection</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={isUpgradingPro}
                onClick={handleUpgradeToPro}
                className="mg-display w-full h-14 rounded-xl bg-[#FF4D00] hover:bg-[#E04400] text-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111] font-extrabold uppercase tracking-wide text-base flex items-center justify-center gap-2 transition active:translate-y-0.5"
              >
                {isUpgradingPro ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
                {isUpgradingPro ? "Redirecting to Stripe..." : `Activate 0% Fee Pro — ${PRO_PRICE_LABEL}`}
              </button>
              <button
                type="button"
                onClick={() => setShowProModal(false)}
                className="mg-mono w-full h-10 rounded-lg bg-transparent text-[#111111]/70 hover:text-[#111111] text-xs font-bold uppercase tracking-wider"
              >
                Continue on Unlimited Starter ({PLATFORM_FEE_PCT}% Fee)
              </button>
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

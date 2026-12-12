"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

export default function SplashScreen() {
  const [stage, setStage] = useState<"enter" | "active" | "exit" | "done">("enter");

  useEffect(() => {
    const enterTimer = setTimeout(() => setStage("active"), 40);
    const exitTimer = setTimeout(() => setStage("exit"), 1550);
    const doneTimer = setTimeout(() => setStage("done"), 2050);
    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (stage === "done") return null;

  const isEntering = stage === "enter";
  const isExiting = stage === "exit";

  return (
    <>
      <style>{`
        @keyframes mgScanSweep {
          0% { transform: translateY(-100%); opacity: 0; }
          25% { opacity: 1; }
          75% { opacity: 1; }
          100% { transform: translateY(220%); opacity: 0; }
        }
        @keyframes mgBarFill {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          backgroundColor: "#18181b",
          transform: isExiting ? "translateY(-100%)" : "translateY(0%)",
          transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="flex flex-col items-center justify-center text-white pointer-events-none overflow-hidden"
      >
        {/* Subtle blueprint grid background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Badge with smooth scale-in + amber laser scan line */}
        <div
          style={{
            opacity: isEntering ? 0 : 1,
            transform: isEntering ? "scale(0.88)" : "scale(1)",
            transition: "opacity 450ms ease-out, transform 450ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="relative w-24 h-24 rounded-3xl bg-zinc-900 border border-amber-400/40 flex items-center justify-center shadow-2xl overflow-hidden"
        >
          <ShieldCheck className="w-12 h-12 text-amber-400" strokeWidth={2.2} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: "36%",
              background:
                "linear-gradient(to bottom, transparent, rgba(251, 191, 36, 0.35), transparent)",
              animation: "mgScanSweep 1.35s ease-in-out forwards",
            }}
          />
        </div>

        {/* Crisp staggered title reveal */}
        <div
          style={{
            opacity: isEntering ? 0 : 1,
            transform: isEntering ? "translateY(10px)" : "translateY(0px)",
            transition: "opacity 450ms ease-out 120ms, transform 450ms ease-out 120ms",
          }}
          className="mt-6 text-center"
        >
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Margin<span className="text-amber-400">Guard</span>
          </h1>
          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
            Field Change Orders
          </p>
        </div>

        {/* Smooth left-to-right progress bar */}
        <div className="mt-8 w-44 h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            style={{
              height: "100%",
              width: "100%",
              backgroundColor: "#fbbf24",
              transformOrigin: "left center",
              animation: "mgBarFill 1.45s cubic-bezier(0.25, 1, 0.5, 1) forwards",
            }}
          />
        </div>
      </div>
    </>
  );
}

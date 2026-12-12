import { ShieldCheck } from "lucide-react";

export default function Loading() {
  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, backgroundColor: "#18181b" }}
      className="flex flex-col items-center justify-center text-white"
    >
      <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-amber-400/40 flex items-center justify-center shadow-xl">
        <ShieldCheck className="w-10 h-10 text-amber-400" strokeWidth={2.2} />
      </div>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
        Margin<span className="text-amber-400">Guard</span>
      </h1>
    </div>
  );
}

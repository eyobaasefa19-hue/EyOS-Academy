"use client";

import { useEffect } from "react";

/** ያልተጠበቀ ስህተት ሲፈጠር የሚታይ ገጽ (ገጹን ሳይሰብር)። */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#060a14] px-6 text-slate-200">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-rose-600/15 blur-[130px]" />

      <div className="relative z-10 max-w-md space-y-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-3xl">⚠️</span>
        <div className="space-y-2">
          <h1 className="text-xl font-black text-white sm:text-2xl">ይቅርታ፣ የሆነ ችግር ተፈጥሯል</h1>
          <p className="text-sm leading-relaxed text-slate-400">እባክዎ እንደገና ይሞክሩ። ችግሩ ከቀጠለ ገጹን ዳግም ይክፈቱ።</p>
          {error.digest && <p className="pt-1 font-mono text-[11px] text-slate-600">ref: {error.digest}</p>}
        </div>
        <button
          onClick={() => reset()}
          className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-fuchsia-500 sm:w-auto"
        >
          እንደገና ሞክር
        </button>
      </div>
    </main>
  );
}

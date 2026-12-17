"use client";

import { useEffect } from "react";

/** ያልተጠበቀ ስህተት ሲፈጠር የሚታይ ገጽ (ገጹን ሳይሰብር)። */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-rose-400">ስህተት</p>
        <h1 className="text-2xl font-black text-white">ይቅርታ፣ የሆነ ችግር ተፈጥሯል</h1>
        <p className="text-sm text-slate-400">እባክዎ እንደገና ይሞክሩ። ችግሩ ከቀጠለ ገጹን ዳግም ይክፈቱ።</p>
        <button
          onClick={() => reset()}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm"
        >
          እንደገና ሞክር
        </button>
      </div>
    </main>
  );
}

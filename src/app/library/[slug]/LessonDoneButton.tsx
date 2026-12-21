"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** P2-03: ትምህርት ማጠናቀቅ/መቀልበስ — በ /api/lessons/progress በኩል (server ይረጋገጣል)። */
export default function LessonDoneButton({ lessonId, initialDone }: { lessonId: string; initialDone: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState(initialDone);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const toggle = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/lessons/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, isCompleted: !done }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.error || "አልተሳካም፤ እንደገና ይሞክሩ።");
        return;
      }
      setDone(!done);
      if (!done) setMsg(data.rewardGiven ? "ጎበዝ! +15 XP ✅" : "ተጠናቅቋል ✅");
    } catch {
      setMsg("ግንኙነት ችግር አጋጥሟል።");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={toggle}
        disabled={busy}
        className={`text-xs font-bold px-4 py-2 rounded-lg disabled:opacity-60 ${
          done
            ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
            : "bg-indigo-600 hover:bg-indigo-500 text-white"
        }`}
      >
        {busy ? "..." : done ? "✓ ተጠናቅቋል (ለመቀልበስ ነካ)" : "ትምህርቱን ጨርሻለሁ (+15 XP)"}
      </button>
      {msg && <span className="text-xs text-emerald-300">{msg}</span>}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EnrollButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const enroll = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/courses/${slug}/checkout`, { method: "POST" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.error || "ምዝገባው አልተሳካም፤ እንደገና ይሞክሩ።");
        return;
      }
      router.push("/dashboard");
    } catch {
      setMsg("ግንኙነት ችግር አጋጥሟል፤ እንደገና ይሞክሩ።");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={enroll}
        disabled={busy}
        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold rounded-xl text-sm"
      >
        {busy ? "በመመዝገብ ላይ..." : "ነፃ ይመዝገቡ (Enroll Free)"}
      </button>
      {msg && <p className="text-xs text-amber-300">{msg}</p>}
    </div>
  );
}

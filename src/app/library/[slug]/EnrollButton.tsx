"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** ምዝገባ፦ ተጠቃሚው በገጹ ላይ ይቆያል፣ «ተመዝግበዋል» ይታያል። */
export default function EnrollButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // ገጹ ሲከፈት ቀድሞ የተመዘገበ ከሆነ አሳይ
  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/profile", { method: "GET" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.enrolledCourses?.some((c: { id: string }) => c.id === slug)) {
          setEnrolled(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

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
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setEnrolled(true);
      setMsg("ተመዝግበዋል ✅ ትምህርቱን ከታች ማንበብ ይችላሉ።");
    } catch {
      setMsg("ግንኙነት ችግር አጋጥሟል፤ እንደገና ይሞክሩ።");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {enrolled ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-6 py-3 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm">
            ✓ ተመዝግበዋል
          </span>
          <Link href="/dashboard" className="text-xs text-indigo-300 underline underline-offset-4">
            ወደ ዳሽቦርድ ሂድ
          </Link>
        </div>
      ) : (
        <button
          onClick={enroll}
          disabled={busy}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold rounded-xl text-sm"
        >
          {busy ? "በመመዝገብ ላይ..." : "ነፃ ይመዝገቡ (Enroll Free)"}
        </button>
      )}
      {msg && <p className="text-xs text-emerald-300">{msg}</p>}
    </div>
  );
}

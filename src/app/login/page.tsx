"use client";

import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // የ Supabase Browser Client (ቶከኑን በ Cookie ውስጥ ሴቭ እንዲያደርግልን)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // የ Supabase ስህተቶችን ወደ አማርኛ መቀየር
        if (error.message.includes("Invalid login credentials")) {
          setErrorMsg("የተሳሳተ ኢሜይል ወይም የይለፍ ቃል አስገብተዋል!");
        } else {
          setErrorMsg(error.message);
        }
        setLoading(false);
      } else {
        setSuccessMsg("በተሳካ ሁኔታ ገብተዋል! ወደ ዳሽቦርድ በመጓዝ ላይ...");
        
        // ራውተር ከመጠቀም ይልቅ አድሶ በሙሉ ገጽ እንልከዋለን (Cookie በትክክል እንዲነበብ)
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 800);
      }
    } catch (err) {
      setErrorMsg("ያልተጠበቀ ስህተት አጋጥሟል። እባክዎ እንደገና ይሞክሩ።");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060a14] px-4 py-16 text-slate-200">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[24rem] w-[24rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-xl shadow-indigo-500/30">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white">EyOS Academy</h1>
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">እንኳን ደህና መጡ! ኢሜይልና የይለፍ ቃልዎን ያስገቡ</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">ኢሜይል (Email)</label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-500 transition-colors group-focus-within:text-indigo-300"><Mail className="h-4 w-4" /></span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@gmail.com" className="w-full rounded-2xl border border-white/10 bg-black/30 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-600 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/60" required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">የይለፍ ቃል (Password)</label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-500 transition-colors group-focus-within:text-indigo-300"><Lock className="h-4 w-4" /></span>
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-2xl border border-white/10 bg-black/30 py-3.5 pl-11 pr-12 text-sm text-white placeholder:text-slate-600 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/60" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "ይለፍ ቃሉን ደብቅ" : "ይለፍ ቃሉን አሳይ"} className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-500 transition-colors hover:text-slate-200">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
              </div>
            </div>
            {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}
          {successMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{successMsg}</p>
            </div>
          )}
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:from-indigo-500 hover:to-fuchsia-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /><span>በማረጋገጥ ላይ...</span></>) : "ይግቡ"}
            </button>
          </form>
          <div className="mt-6 flex items-center justify-between text-xs">
            <span className="text-slate-500">ይለፍ ቃል ረሱ? በቅርቡ ይገኛል</span>
          </div>
          <p className="mt-7 border-t border-white/10 pt-6 text-center text-xs text-slate-400">
            አካውንት የለዎትም?{" "}
            <Link href="/signup" className="font-bold text-indigo-300 hover:text-white">አዲስ ይመዝገቡ</Link>
          </p>
        </div>
        <p className="mt-6 text-center text-[11px] text-slate-500">© {new Date().getFullYear()} EyOS Academy</p>
      </div>
    </div>
  );
}

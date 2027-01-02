"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

const MIN_PASSWORD = 6;

/** የ Supabase ስህተቶችን ወደ አማርኛ መቀየር (የታወቁት ብቻ፤ ሌላው ቃል በቃል) */
function toAmharicError(message: string): string {
  if (message.includes("User already registered")) {
    return "ይህ ኢሜይል አስቀድሞ ተመዝግቧል! እባክዎ በሌላ ይሞክሩ ወይም ይግቡ (Login)።";
  }
  if (message.toLowerCase().includes("rate limit") || message.toLowerCase().includes("too many")) {
    return "ብዙ ሙከራዎች ተደርገዋል፤ ጥቂት ቆይተው ይሞክሩ።";
  }
  if (message.includes("Password should be at least")) {
    return "የይለፍ ቃል (Password) ቢያንስ 6 ፊደላት ወይም ቁጥሮች መያዝ አለበት።";
  }
  return message;
}

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation (ከ 6 ፊደል በታች ከሆነ)
    if (password.length < MIN_PASSWORD) {
      setErrorMsg("የይለፍ ቃል (Password) ቢያንስ 6 ፊደላት ወይም ቁጥሮች መያዝ አለበት።");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setErrorMsg(toAmharicError(error.message));
        setLoading(false);
      } else {
        setSuccessMsg("✅ የምዝገባ መልእክት ተልኳል! እባክዎ ኢሜይልዎን ቼክ በማድረግ ያረጋግጡ።");
        // ተጠቃሚው መልእክቱን አንብቦ እንዲጨርስ 3 ሰከንድ እንጠብቃለን
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    } catch (err) {
      setErrorMsg("ያልተጠበቀ ስህተት አጋጥሟል። እባክዎ እንደገና ይሞክሩ።");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-white/10 bg-inset py-3.5 text-sm text-white placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-accent/60";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4 py-16 text-slate-200">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[24rem] w-[24rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-xl shadow-indigo-500/30" aria-hidden="true">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
            </svg>
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white">EyOS Academy</h1>
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">አዲስ አካውንት ይፍጠሩ እና ዛሬውኑ መማር ይጀምሩ</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-8">
          <form onSubmit={handleSignUp} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-300">ኢሜይል (Email)</label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400 transition-colors group-focus-within:text-accent-hover" aria-hidden="true">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className={`${inputClass} pl-11 pr-4`}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-300">የይለፍ ቃል (Password)</label>
              <div className="group relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400 transition-colors group-focus-within:text-accent-hover" aria-hidden="true">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  name="new-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={MIN_PASSWORD}
                  aria-describedby="signup-password-hint"
                  placeholder="••••••••"
                  className={`${inputClass} pl-11 pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "ይለፍ ቃሉን ደብቅ" : "ይለፍ ቃሉን አሳይ"}
                  aria-pressed={showPassword}
                  className={`absolute inset-y-0 right-0 flex items-center rounded pr-4 text-slate-400 transition-colors hover:text-slate-200 ${FOCUS}`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {/* መስፈርቱ ሁልጊዜ ይታያል (placeholder ከመተየብ ይጠፋል) */}
              <p id="signup-password-hint" className="text-[11px] text-slate-400">ቢያንስ {MIN_PASSWORD} ፊደላት ወይም ቁጥሮች</p>
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft p-3.5 text-xs leading-relaxed text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{errorMsg}</p>
              </div>
            )}
            {successMsg && (
              <div role="status" className="flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success-soft p-3.5 text-xs leading-relaxed text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{successMsg}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:from-indigo-500 hover:to-fuchsia-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>በመመዝገብ ላይ...</span>
                </>
              ) : (
                "ይመዝገቡ"
              )}
            </button>
          </form>

          <p className="mt-7 border-t border-white/10 pt-6 text-center text-xs text-slate-400">
            አካውንት አለዎት?{" "}
            <Link href="/login" className={`rounded font-bold text-indigo-300 hover:text-white ${FOCUS}`}>ይግቡ</Link>
          </p>
        </div>
        <p className="mt-6 text-center text-[11px] text-slate-400">© {new Date().getFullYear()} EyOS Academy</p>
      </div>
    </div>
  );
}

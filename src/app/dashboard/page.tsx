"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import {
  LayoutDashboard, BookOpen, User, ShieldAlert, Flame, Zap, Clock, Trophy, Coins,
  PenTool, MessageSquare, Mic, PlayCircle, ChevronRight, ArrowUpRight, LogOut, Sparkles, Target,
} from "lucide-react";

interface UserStats {
  username: string;
  xp: number;
  coins: number;
  streakDays: number;
  currentLevel: number;
  dailyGoalPercent: number;
}

interface CoreModule {
  id: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  href: string;
  tint: string;
}

interface CourseItem {
  id: string;
  title: string;
  category: string;
  totalLessons: number;
  completedLessons?: number;
  progressPercent: number;
  resumeOrder?: number | null;
}

// ለየትኞቹ ኮርሶች የትምህርት ማጫወቻ (learn page) ዳታ አለ
const LEARN_READY = ["flutter-mobile-mastery", "aviation-logistics-pro"];

/** ቀጥል የሚወስድበት አድራሻ */
function resumeHref(course: CourseItem): string {
  if (course.id.startsWith("eyoslingua-")) {
    return `/library/${course.id}${course.resumeOrder ? `#lesson-${course.resumeOrder}` : ""}`;
  }
  if (LEARN_READY.includes(course.id)) return `/courses/${course.id}/learn`;
  return `/courses/${course.id}`;
}

const CORE_MODULES: CoreModule[] = [
  { id: "grammar", title: "Grammar & Basics", desc: "ሰዋሰው እና መሠረታዊ የዓረፍተ ነገር አወቃቀር", icon: <PenTool className="w-5 h-5" />, href: "/lessons/grammar", tint: "from-sky-500 to-blue-600" },
  { id: "vocab", title: "Vocabulary Builder", desc: "ቃላትን ለማጠናከር እና ለማስታወስ", icon: <BookOpen className="w-5 h-5" />, href: "/lessons/vocabulary", tint: "from-violet-500 to-purple-600" },
  { id: "ai-tutor", title: "AI Chat Tutor", desc: "ከAI ጋር በመወያየት በቀጥታ ተለማመዱ", icon: <MessageSquare className="w-5 h-5" />, href: "/lessons/ai-chat", tint: "from-emerald-500 to-teal-600" },
  { id: "practical", title: "Practical Hub", desc: "የንግግር፣ የጽሑፍ እና የዕለት ተዕለት ክህሎት", icon: <Mic className="w-5 h-5" />, href: "/lessons/practical-hub", tint: "from-amber-500 to-orange-600" },
];

/** የዕለታዊ ግብ ክብ (SVG ring) */
function GoalRing({ percent }: { percent: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
        <circle cx="55" cy="55" r={r} className="stroke-white/10" strokeWidth="10" fill="none" />
        <circle
          cx="55" cy="55" r={r} fill="none" strokeWidth="10" strokeLinecap="round"
          stroke="url(#goalGrad)" strokeDasharray={c} strokeDashoffset={c - (c * p) / 100}
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="goalGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-white leading-none">{p}%</span>
        <span className="text-[10px] text-slate-400 mt-1">ዛሬ</span>
      </div>
    </div>
  );
}

/** አንድ የስታት ካርድ */
function StatTile({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${accent} shadow-lg`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-slate-400 font-medium">{label}</p>
        <p className="text-lg font-black text-white leading-tight">{value}</p>
      </div>
    </div>
  );
}

export default function ProDashboard() {
  const [stats, setStats] = useState<UserStats>({
    username: "Scholar", xp: 0, coins: 0, streakDays: 0, currentLevel: 1, dailyGoalPercent: 0,
  });
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    setMounted(true);
    setToday(new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));

    const load = async () => {
      try {
        // ማንነት በ server (session cookie) ይረጋገጣል
        const res = await fetch("/api/user/profile", { method: "GET" });
        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (!res.ok) {
          setLoadError(true);
          return;
        }
        const data = await res.json();
        if (data.user) {
          setStats({
            username: data.user.username || data.user.email?.split("@")[0] || "Scholar",
            xp: data.user.xpPoints || 0,
            coins: data.user.coins || 0,
            streakDays: data.user.streak || 0,
            currentLevel: data.user.currentLevel || 1,
            dailyGoalPercent: data.user.dailyGoalPercent || 0,
          });
          setIsAdmin(data.user.role === "ADMIN");
          setCourses(
            (data.enrolledCourses || []).map((c: any) => ({
              id: c.id,
              title: c.title,
              category: "",
              totalLessons: c.totalLessons || 0,
              completedLessons: c.completedLessons || 0,
              progressPercent: c.progressPercentage || 0,
              resumeOrder: c.resumeOrder ?? null,
            }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-[#060a14] flex flex-col items-center justify-center text-slate-200">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <Sparkles className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
        </div>
        <p className="text-xs font-medium tracking-wide text-slate-400 mt-5">የተማሪ መረጃ በመጫን ላይ…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#060a14] flex flex-col items-center justify-center px-6 text-center text-slate-200">
        <p className="text-base font-bold text-white">የተማሪ መረጃ ማግኘት አልተቻለም</p>
        <p className="text-xs text-slate-400 mt-2 max-w-xs">ግንኙነቱን ያረጋግጡ እና ዳግም ይሞክሩ።</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold"
        >
          እንደገና ሞክር
        </button>
      </div>
    );
  }

  // «ቀጥል» ዋና ድርጊት: ገና ያልተጠናቀቀ፣ ትምህርት ያለው የመጀመሪያው ኮርስ
  const nextCourse = courses.find((c) => c.totalLessons > 0 && c.progressPercent < 100) ?? courses.find((c) => c.totalLessons > 0);

  return (
    <div className="min-h-screen bg-[#060a14] text-slate-200 pb-28 md:pb-16 selection:bg-indigo-500/30 relative overflow-hidden">
      {/* ዳራ ብርሃን */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 -right-40 w-[26rem] h-[26rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <main className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* ─── HERO ─── */}
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-300">
                <Clock className="w-3.5 h-3.5" /> {today}
              </span>
              <div>
                <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                  ሰላም፣ {stats.username} <span className="inline-block">👋</span>
                </h1>
                <p className="mt-2 text-sm text-slate-400 max-w-xl leading-relaxed">
                  አሁን በ<span className="font-bold text-amber-300"> {stats.streakDays} ቀን </span>ተከታታይነት ላይ ነዎት።
                  ዛሬም ትንሽ ቢሆን ይቀጥሉ — ትንሽ ዕለታዊ እድገት ትልቅ ለውጥ ያመጣል።
                </p>
              </div>
              {nextCourse ? (
                <Link
                  href={resumeHref(nextCourse)}
                  className="group inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_40px_-10px_rgba(99,102,241,0.6)] transition-all active:scale-[0.98]"
                >
                  <PlayCircle className="w-5 h-5" />
                  <span className="text-left">
                    ቀጥል — <span className="font-medium opacity-90">{nextCourse.title}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              ) : (
                <Link href="/courses" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-bold text-white transition-colors">
                  ኮርስ ይምረጡ <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-black/30 p-5">
              <GoalRing percent={stats.dailyGoalPercent} />
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">ዕለታዊ ግብ</p>
                <p className="text-sm text-white font-bold">በቀን 3 እንቅስቃሴ</p>
                <p className="text-xs text-slate-400 leading-snug">ቻት፣ ትምህርት ወይም ልምምድ — ሁሉም ይቆጠራል።</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── STATS ─── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatTile icon={<Zap className="w-5 h-5 text-white" />} label="ጠቅላላ XP" value={stats.xp.toLocaleString()} accent="from-indigo-500 to-violet-600" />
          <StatTile icon={<Trophy className="w-5 h-5 text-white" />} label={`ደረጃ ${stats.currentLevel}`} value="Scholar" accent="from-amber-400 to-orange-500" />
          <StatTile icon={<Flame className="w-5 h-5 text-white" />} label="Streak" value={`${stats.streakDays} ቀን`} accent="from-rose-500 to-red-600" />
          <StatTile icon={<Coins className="w-5 h-5 text-white" />} label="ሳንቲም" value={stats.coins} accent="from-emerald-500 to-teal-600" />
        </section>

        {/* ─── LEARNING MODULES ─── */}
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">የመማሪያ ክፍሎች</h2>
              <p className="text-xs text-slate-400 mt-0.5">ከአራቱ ክፍሎች ይምረጡ</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CORE_MODULES.map((mod) => (
              <Link key={mod.id} href={mod.href} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] p-5 transition-all duration-300 hover:-translate-y-0.5">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br ${mod.tint} flex items-center justify-center text-white shadow-lg`}>
                    {mod.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center justify-between gap-2">
                      {mod.title}
                      <ChevronRight className="w-4 h-4 text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ─── COURSES ─── */}
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">የጀመርካቸው ኮርሶች</h2>
              <p className="text-xs text-slate-400 mt-0.5">{courses.length} ኮርስ</p>
            </div>
            <Link href="/courses" className="text-xs font-semibold text-indigo-300 hover:text-white inline-flex items-center gap-1 transition-colors">
              ሁሉንም እይ <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
              <Target className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="mt-3 text-sm text-slate-300">ገና ምንም ኮርስ አልተመዘገቡም</p>
              <Link href="/courses" className="mt-4 inline-block text-sm font-bold text-indigo-300 hover:text-white">ኮርሶችን ይመልከቱ →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => {
                const hasLessons = course.totalLessons > 0;
                return (
                  <article key={course.id} className="group rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-indigo-400/30 p-5 transition-all duration-300 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">{course.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {hasLessons
                            ? `${course.completedLessons ?? 0} ከ ${course.totalLessons} ትምህርቶች`
                            : "ትምህርቶቹ በቅርቡ ይጨመራሉ"}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-emerald-300">{course.progressPercent}%</span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-700"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>

                    {hasLessons ? (
                      <Link
                        href={resumeHref(course)}
                        className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition-colors"
                      >
                        <PlayCircle className="w-4 h-4" /> ቀጥል
                      </Link>
                    ) : (
                      <span className="mt-auto inline-flex items-center justify-center rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-500 cursor-not-allowed">
                        በቅርቡ ይገኛል
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ─── FOOTER ACTIONS ─── */}
        <div className="flex items-center justify-between border-t border-white/10 pt-6">
          <p className="text-[11px] text-slate-500">EyOS Academy · Built for Ethiopian learners</p>
          <button onClick={handleSignOut} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" /> ውጣ
          </button>
        </div>
      </main>

      {/* ─── MOBILE BOTTOM NAV ─── */}
      <nav className="fixed bottom-0 inset-x-0 md:hidden z-50 border-t border-white/10 bg-[#0a0f1d]/95 backdrop-blur-2xl px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex justify-around items-center max-w-md mx-auto">
          <Link href="/dashboard" className="flex flex-col items-center gap-1 text-indigo-300">
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Dashboard</span>
          </Link>
          <Link href="/courses" className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-200 transition-colors">
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-medium">Courses</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-200 transition-colors">
            <User className="w-5 h-5" />
            <span className="text-[10px] font-medium">Profile</span>
          </Link>
          {isAdmin && (
            <Link href="/admin" className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-200 transition-colors">
              <ShieldAlert className="w-5 h-5" />
              <span className="text-[10px] font-medium">Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}

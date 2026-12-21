"use client";

import { useEffect, useState, ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import {
  Trophy, Flame, Coins, BookOpen, CheckCircle, Loader2, ArrowRight,
  Edit3, X, Save, Upload, Camera, LogOut, Award, ShieldCheck, Sparkles,
  User, Settings, AlertCircle, Check,
} from "lucide-react";

interface UserProfileData {
  id: string;
  fullName: string;
  username?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  xpPoints: number;
  coins: number;
  streakDays: number;
  email: string;
  currentLevel?: number;
  levelProgressPercent?: number;
}

interface EnrolledCourse {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string | null;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

type TabKey = "courses" | "achievements" | "settings";

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "courses", label: "የእኔ ኮርሶች", icon: <BookOpen className="w-4 h-4" /> },
  { key: "achievements", label: "ባጆች", icon: <Award className="w-4 h-4" /> },
  { key: "settings", label: "ቅንብሮች", icon: <Settings className="w-4 h-4" /> },
];

/** ዙሪያ የሚሄድ የደረጃ ቀለበት */
function LevelRing({ percent, level }: { percent: number; level: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} className="stroke-white/10" strokeWidth="8" fill="none" />
        <circle
          cx="50" cy="50" r={r} fill="none" strokeWidth="8" strokeLinecap="round"
          stroke="url(#lvlGrad)" strokeDasharray={c} strokeDashoffset={c - (c * p) / 100}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="lvlGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#f0abfc" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Level</span>
        <span className="text-2xl font-black text-white leading-none">{level}</span>
      </div>
    </div>
  );
}

/** ትንሽ የስታት ንጥል */
function MiniStat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string | number; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>{icon}</div>
      <div>
        <p className="text-[11px] font-medium text-slate-400">{label}</p>
        <p className="text-lg font-black text-white leading-tight">{value}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [stats, setStats] = useState<{ totalCompletedLessons: number; totalEnrolledCourses: number } | null>(null);
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("courses");

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [editFullName, setEditFullName] = useState<string>("");
  const [editEmail, setEditEmail] = useState<string>("");
  const [editBio, setEditBio] = useState<string>("");
  const [editAvatarUrl, setEditAvatarUrl] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  async function fetchProfileData() {
    try {
      setLoading(true);
      setError(null);

      // ማንነት በ server ከ session cookie ይወሰናል (email ከ client አይላክም)
      const res = await fetch("/api/user/profile", { method: "GET" });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "መረጃውን መጫን አልተቻለም");

      const userProfile = data.profile || data.user;

      setProfile(userProfile ?? null);
      setStats(data.stats ?? { totalCompletedLessons: 0, totalEnrolledCourses: 0 });
      setCourses(Array.isArray(data.enrolledCourses) ? data.enrolledCourses : []);

      if (userProfile) {
        setEditFullName(userProfile.fullName || userProfile.username || "");
        setEditEmail(userProfile.email || "");
        setEditBio(userProfile.bio || "");
        setEditAvatarUrl(userProfile.avatarUrl || "");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "ያልታወቀ ስህተት ተፈጥሯል");
    } finally {
      setLoading(false);
    }
  }

  // ፎቶን አነስ አድርጎ አዘጋጅ (Canvas Image Compressor)
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new window.Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_SIZE = 250;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          resolve(canvas.toDataURL("image/jpeg", 0.6));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedBase64 = await compressImage(file);
      setEditAvatarUrl(compressedBase64);
      showToast("ፎቶው ተዘጋጅቷል፤ አሁን «አስቀምጥ» ይጫኑ", "success");
    } catch {
      showToast("ፎቶውን ማዘጋጀት አልተቻለም፤ ሌላ ምስል ይሞክሩ", "error");
    }
  };

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;

    try {
      setIsUpdating(true);
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editFullName,
          bio: editBio,
          avatarUrl: editAvatarUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ማስተካከል አልተቻለም");

      setIsEditOpen(false);
      showToast("ፕሮፋይልዎ ተስተካክሏል!", "success");
      await fetchProfileData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "ስህተት ተፈጥሯል", "error");
    } finally {
      setIsUpdating(false);
    }
  }

  const handleSignOut = async () => {
    if (!confirm("እርግጠኛ ነዎት መውጣት ይፈልጋሉ?")) return;
    try {
      await supabase.auth.signOut();
      if (typeof window !== "undefined") {
        // የEyOS ዳታ ብቻ (progress_ እና notes_) — ሌላ የብሮውዘር ዳታ አይነካም
        Object.keys(localStorage)
          .filter((k) => k.startsWith("progress_") || k.startsWith("notes_"))
          .forEach((k) => localStorage.removeItem(k));
        sessionStorage.clear();
      }
      showToast("በስኬት ወጥተዋል", "success");
      router.push("/login");
    } catch {
      showToast("መውጣት አልተቻለም፤ እንደገና ይሞክሩ", "error");
    }
  };

  // ─── LOADING ───
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060a14] text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          <p className="text-xs font-medium text-slate-400">ፕሮፋይል በመጫን ላይ…</p>
        </div>
      </div>
    );
  }

  // ─── ERROR ───
  if (error || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#060a14] p-6 text-center">
        <p className="text-sm font-semibold text-rose-300">{error || "የተማሪው መረጃ አልተገኘም"}</p>
        <button
          onClick={() => fetchProfileData()}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
        >
          እንደገና ሞክር
        </button>
      </div>
    );
  }

  const userInitial = profile.fullName ? profile.fullName.charAt(0).toUpperCase() : "U";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060a14] pb-28 text-slate-200">
      <div className="pointer-events-none absolute -top-48 -left-40 h-[28rem] w-[28rem] rounded-full bg-indigo-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/2 -right-44 h-[26rem] w-[26rem] rounded-full bg-fuchsia-600/10 blur-[130px]" />

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-20 z-[60] flex items-center gap-2 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
            toast.type === "success"
              ? "border-emerald-400/30 bg-emerald-950/80 text-emerald-200"
              : "border-rose-400/30 bg-rose-950/80 text-rose-200"
          }`}
        >
          {toast.type === "success" ? <Check className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span className="text-xs font-semibold">{toast.message}</span>
        </div>
      )}

      <main className="relative mx-auto max-w-5xl space-y-8 px-4 pt-6 sm:px-6">
        {/* ─── HERO ─── */}
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] shadow-2xl backdrop-blur-2xl">
          <div className="h-28 bg-gradient-to-r from-indigo-600/50 via-fuchsia-600/40 to-amber-500/30" />
          <div className="-mt-14 flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-3xl border-4 border-[#0b1020] bg-gradient-to-br from-indigo-600 to-fuchsia-600 shadow-xl">
              {profile.avatarUrl ? (
                <Image src={profile.avatarUrl} alt={profile.fullName} fill className="object-cover" unoptimized />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-4xl font-black text-white">{userInitial}</span>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              <h1 className="truncate text-2xl font-black tracking-tight text-white sm:text-3xl">{profile.fullName}</h1>
              <p className="truncate text-xs text-slate-400">{profile.email}</p>
              {profile.bio && (
                <p className="mx-auto max-w-md rounded-xl border border-white/5 bg-black/30 p-3 text-xs leading-relaxed text-slate-300 sm:mx-0">
                  {profile.bio}
                </p>
              )}
              <div className="pt-1">
                <button
                  onClick={() => setIsEditOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/20"
                >
                  <Edit3 className="h-3.5 w-3.5" /> ፕሮፋይል አስተካክል
                </button>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <LevelRing percent={profile.levelProgressPercent || 0} level={profile.currentLevel || 1} />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs"><Trophy className="h-3.5 w-3.5 text-amber-300" /><span className="font-bold text-white">{profile.xpPoints ?? 0}</span><span className="text-slate-500">XP</span></div>
                <div className="flex items-center gap-2 text-xs"><Flame className="h-3.5 w-3.5 text-orange-400" /><span className="font-bold text-white">{profile.streakDays ?? 0}</span><span className="text-slate-500">ቀን streak</span></div>
                <div className="flex items-center gap-2 text-xs"><Coins className="h-3.5 w-3.5 text-yellow-300" /><span className="font-bold text-white">{profile.coins ?? 0}</span><span className="text-slate-500">ሳንቲም</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── TABS ─── */}
        <div className="flex gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                  active ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ─── COURSES TAB ─── */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <MiniStat icon={<BookOpen className="h-5 w-5 text-indigo-300" />} label="የተመዘገቡ ኮርሶች" value={stats?.totalEnrolledCourses || 0} tone="bg-indigo-500/15" />
              <MiniStat icon={<CheckCircle className="h-5 w-5 text-emerald-300" />} label="ያለቁ ትምህርቶች" value={stats?.totalCompletedLessons || 0} tone="bg-emerald-500/15" />
            </div>

            {courses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
                <p className="text-sm text-slate-300">እስካሁን በምንም ኮርስ አልተመዘገቡም</p>
                <Link href="/courses" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-300 hover:text-white">
                  ኮርሶችን ይመልከቱ <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {courses.map((course) => {
                  const pct = Math.min(100, Math.max(0, course.progressPercentage));
                  return (
                    <article key={course.id} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-indigo-400/30 hover:bg-white/[0.06]">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-800">
                          {course.thumbnail ? (
                            <Image src={course.thumbnail} alt="" fill className="object-cover" unoptimized />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-500"><BookOpen className="h-5 w-5" /></div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-white">{course.title}</h3>
                          <p className="text-[11px] text-slate-400">{course.completedLessons} ከ {course.totalLessons} ትምህርቶች</p>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-slate-400">ሂደት</span>
                          <span className="text-indigo-300">{pct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ─── ACHIEVEMENTS TAB ─── */}
        {activeTab === "achievements" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-black text-white">ባጆችና ማዕረጎች</h2>
              <p className="mt-0.5 text-xs text-slate-400">በመማርዎ ሲያድጉ አዳዲስ ባጆች ይከፈታሉ</p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-500/[0.06] p-5 text-center">
                <ShieldCheck className="h-9 w-9 text-indigo-300" />
                <span className="text-xs font-bold text-white">Level {profile.currentLevel || 1} Scholar</span>
                <span className="text-[10px] font-bold text-emerald-300">ተከፍቷል</span>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/[0.06] p-5 text-center">
                <Trophy className="h-9 w-9 text-amber-300" />
                <span className="text-xs font-bold text-white">Top Student</span>
                <span className="text-[10px] font-bold text-amber-300">{profile.xpPoints ?? 0} XP</span>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-orange-400/30 bg-orange-500/[0.06] p-5 text-center">
                <Flame className="h-9 w-9 text-orange-300" />
                <span className="text-xs font-bold text-white">Streak Master</span>
                <span className="text-[10px] font-bold text-orange-300">{profile.streakDays ?? 0} ቀናት</span>
              </div>
            </div>
          </section>
        )}

        {/* ─── SETTINGS TAB ─── */}
        {activeTab === "settings" && (
          <section className="space-y-3">
            <button
              onClick={() => setIsEditOpen(true)}
              className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-indigo-400/30 hover:bg-white/[0.06]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15"><User className="h-4 w-4 text-indigo-300" /></span>
                <span>
                  <span className="block text-sm font-bold text-white">የግል መረጃ</span>
                  <span className="block text-[11px] text-slate-400">ስም፣ ፎቶ እና ቢዮ</span>
                </span>
              </span>
              <Edit3 className="h-4 w-4 text-indigo-300" />
            </button>

            <button
              onClick={handleSignOut}
              className="flex w-full items-center justify-between rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-4 text-left transition hover:bg-rose-500/10"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15"><LogOut className="h-4 w-4 text-rose-300" /></span>
                <span className="text-sm font-bold text-rose-200">ከአካውንት ውጣ</span>
              </span>
              <ArrowRight className="h-4 w-4 text-rose-300" />
            </button>
          </section>
        )}
      </main>

      {/* ─── EDIT MODAL ─── */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="max-h-[90vh] w-full max-w-md space-y-5 overflow-y-auto rounded-3xl border border-white/10 bg-[#0c1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-black text-white">ፕሮፋይል አስተካክል</h3>
              <button onClick={() => setIsEditOpen(false)} aria-label="ዝጋ (Close)" className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="flex flex-col items-center gap-3 py-1">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-indigo-400/40 bg-slate-800">
                  {editAvatarUrl ? (
                    <Image src={editAvatarUrl} alt="ቅድመ-እይታ" fill className="object-cover" unoptimized />
                  ) : (
                    <Camera className="absolute inset-0 m-auto h-8 w-8 text-slate-500" />
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/20">
                  <Upload className="h-3.5 w-3.5" />
                  <span>ፎቶ ምረጥ</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">ሙሉ ስም</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">ኢሜይል</label>
                <input
                  type="email"
                  value={editEmail}
                  readOnly
                  aria-readonly="true"
                  title="ኢሜይል መቀየር በቅርቡ በSupabase Auth በኩል ይታከላል"
                  required
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-xs text-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">ወይም የፎቶ ሊንክ</label>
                <input
                  type="url"
                  placeholder="https://…"
                  value={editAvatarUrl.startsWith("data:") ? "" : editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">ስለ እኔ</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 rounded-xl bg-white/5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/10">
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>አስቀምጥ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

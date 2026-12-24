/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// --- TYPES (ለብቻው ፋይል እንዳይፈልግ እዚሁ አካትተነዋል) ---
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced" | "All Levels";

export interface Instructor {
  id: string;
  name: string;
  title: string;
  avatar: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  category: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewsCount: number;
  studentsCount: number;
  duration: string;
  lessonsCount: number;
  difficulty: DifficultyLevel;
  language: string;
  instructor: Instructor;
  isFeatured?: boolean;
  isTrending?: boolean;
}

// ሞክ ኮርሶች (Mock Course Data)
const MOCK_COURSES: Course[] = [
  {
    id: "flutter-mobile-mastery",
    title: "Full-Stack Flutter & Supabase Mobile App Development",
    subtitle: "ከስልክህ ላይ ሆነህ ፕሮፌሽናል ሞባይል አፕሊኬሽኖችን መገንባት ተማር",
    description: "በአንድ ስማርት ስልክ ብቻ Flutter እና Supabaseን በመጠቀም የራስህን አፕሊኬሽኖች ገንብተህ Vercel እና Stores ላይ የመልቀቅ ሙሉ ሂደት።",
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=800&auto=format&fit=crop",
    category: "Web Tech", // 🌟 የተስተካከለ: ከ "Mobile Development" ወደ "Web Tech" ተቀይሯል
    price: 999,
    rating: 4.9,
    reviewsCount: 128,
    studentsCount: 1420,
    duration: "18h 30m",
    lessonsCount: 42,
    difficulty: "Intermediate",
    language: "አማርኛ / English",
    instructor: {
      id: "inst-1",
      name: "Eyob Asefa",
      title: "Senior Full-Stack Developer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
    },
    isFeatured: true,
    isTrending: true
  },
  {
    id: "ai-prompt-engineering",
    title: "Advanced Prompt Engineering & AI Automation",
    subtitle: "የ AI ኤጀንቶች እና Prompt Engineering ጥበብን በመማር ስራዎችን አውቶሜት አድርግ",
    description: "የ System Prompts፣ Few-Shot Prompting የላቁ ስልቶችን በመጠቀም በ AI Media (Midjourney, Sora) ከፍተኛ ጥራት ያላቸውን አሴቶች መፍጠር እና API በማገናኘት ብጁ የቪዲዮ/ምስል አውቶሜሽን መገንባት የሚያስተምር ሙሉ ኮርስ።",
    // 🌟 የተስተካከለው የ AI ፎቶ ሊንክ (Working Thumbnail)
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=80",
    category: "Artificial Intelligence",
    price: 0,
    rating: 4.8,
    reviewsCount: 94,
    studentsCount: 890,
    duration: "12h 15m",
    lessonsCount: 28, // Update to match detailed lessons
    difficulty: "All Levels",
    language: "አማርኛ",
    instructor: {
      id: "inst-2",
      name: "Sami Tech",
      title: "AI Researcher & Prompt Engineer",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
    },
    isFeatured: true
  },
  {
    id: "aviation-logistics-pro",
    title: "Aviation Logistics, Cargo & Ground Operations",
    subtitle: "የአየር መንገድ የካርጎ አሰራር፣ የ ULD አያያዝ እና Ground Support (GSE) የተሟላ ስልጠና",
    description: "የአየር መንገድ Cargo Manifest፣ የ ULD አይነቶች (AKE, PAG, PMC)፣ የአውሮፕላን Weight & Balance፣ የ Hazardous Materials (HAZMAT) ህጎች፣ እና የ GSE (High Loaders, Tug Tractors, Belt Loaders) ደህንነቱ የተጠበቀ ኦፕሬሽን ጥልቅ ሙያዊ ትምህርት።",
    thumbnail: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800&auto=format&fit=crop",
    category: "Aviation & Logistics",
    price: 1500,
    rating: 5.0,
    reviewsCount: 210,
    studentsCount: 2300,
    duration: "24h 00m",
    lessonsCount: 35, // Updated to match detailed lessons
    difficulty: "Beginner",
    language: "አማርኛ / English",
    instructor: {
      id: "inst-3",
      name: "Aviation Academy Team",
      title: "Senior Ground Logistics Specialist",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop"
    }
  },
  {
    id: "eyoslingua-grammar",
    title: "English Grammar Essentials",
    subtitle: "ከ Beginner እስከ Advanced — 33 የሰዋስው ክፍሎች በአማርኛ ማብራሪያ",
    description: "የቃል ክፍሎች፣ Tenses፣ Conditionals፣ Passive Voice እና ሌሎች ዋና ዋና ርዕሶች በምሳሌና ጥያቄ።",
    thumbnail: "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=800&auto=format&fit=crop",
    category: "English Lessons",
    price: 0,
    rating: 4.8,
    reviewsCount: 0,
    studentsCount: 0,
    duration: "8h 00m",
    lessonsCount: 33,
    difficulty: "All Levels",
    language: "አማርኛ / English",
    instructor: {
      id: "inst-1",
      name: "Eyob Asefa",
      title: "Senior Full-Stack Developer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
    },
  },
  {
    id: "eyoslingua-vocabulary",
    title: "Core English Vocabulary Builder",
    subtitle: "90 አስፈላጊ የእንግሊዝኛ ቃላት በአማርኛ ትርጉምና ምሳሌ",
    description: "በየዕለቱ ጥቅም ላይ የሚውሉ ቃላትን በምድብና በደረጃ ተማር፤ ከእያንዳንዱ ቃል ጋር ምሳሌ አለ።",
    thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
    category: "English Lessons",
    price: 0,
    rating: 4.8,
    reviewsCount: 0,
    studentsCount: 0,
    duration: "3h 30m",
    lessonsCount: 90,
    difficulty: "All Levels",
    language: "አማርኛ / English",
    instructor: {
      id: "inst-1",
      name: "Eyob Asefa",
      title: "Senior Full-Stack Developer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
    },
  },
  {
    id: "eyoslingua-lessons",
    title: "Everyday English Lessons",
    subtitle: "83 የትምህርት ክፍሎች — ከሰላምታ እስከ የሥራ ቦታ እንግሊዝኛ",
    description: "ለጀማሪ፣ መካከለኛና ከፍተኛ ደረጃ የተዘጋጁ ትምህርቶች፤ እያንዳንዱ ክፍል የቃላት ዝርዝርና አጭር ሰዋስው አለው።",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=800&auto=format&fit=crop",
    category: "English Lessons",
    price: 0,
    rating: 4.8,
    reviewsCount: 0,
    studentsCount: 0,
    duration: "20h 00m",
    lessonsCount: 83,
    difficulty: "All Levels",
    language: "አማርኛ / English",
    instructor: {
      id: "inst-1",
      name: "Eyob Asefa",
      title: "Senior Full-Stack Developer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
    },
  },
];

// 🌟 የተስተካከለ: "Mobile Development" የሚለውን አውጥተን ቀጥታ "Web Tech" አድርገነዋል
const CATEGORIES = ["All", "Web Tech", "Artificial Intelligence", "Aviation & Logistics", "English Lessons"];

export default function CourseCatalogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  // የትምህርት ብዛት ከDB (ካልተሳካ የቋሚው ቁጥር ይቀራል)
  const [lessonCounts, setLessonCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog/counts")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, number>) => {
        if (!cancelled && data && typeof data === "object") setLessonCounts(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredCourses = MOCK_COURSES.filter((course) => {
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesSearch = !q || course.title.toLowerCase().includes(q) || course.subtitle.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="relative min-h-screen bg-[#060a14] text-slate-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-48 left-1/3 w-[32rem] h-[32rem] rounded-full bg-indigo-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/2 -right-48 w-[28rem] h-[28rem] rounded-full bg-fuchsia-600/10 blur-[130px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* HERO */}
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] backdrop-blur-2xl p-6 sm:p-10 shadow-2xl">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white transition-colors">
            ← ወደ ዳሽቦርድ
          </Link>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight text-white">የኮርሶች ካታሎግ</h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-400 leading-relaxed">
            የቪዲዮ ኮርሶች፣ የተግባር ፕሮጀክቶች እና የብቃት ማረጋገጫ — ለሙያዎ የሚመጥን ኮርስ ይምረጡ።
          </p>

          <div className="relative mt-7 max-w-md">
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="ኮርስ ይፈልጉ…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 transition"
            />
          </div>
        </section>

        {/* CATEGORY CHIPS */}
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-600/30"
                    : "border border-white/10 bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* GRID */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const isBookmarked = bookmarkedIds.includes(course.id);
              const isFree = course.price === 0;
              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-indigo-400/30 transition-all duration-300 hover:-translate-y-1 shadow-xl"
                >
                  {/* THUMBNAIL */}
                  <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                    <img
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/cover-default.svg"; }}
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060a14] via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-emerald-300">
                      {course.category}
                    </span>
                    <button
                      onClick={() => toggleBookmark(course.id)}
                      aria-label={isBookmarked ? "ከዕልባት አውጣ" : "ዕልባት አድርግ"}
                      className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/50 backdrop-blur-md p-2 text-white hover:text-indigo-300 transition-colors"
                    >
                      <svg className={`h-4 w-4 ${isBookmarked ? "fill-indigo-400 text-indigo-400" : "fill-none"}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                      </svg>
                    </button>
                  </div>

                  {/* BODY */}
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-amber-300">★ {course.rating}
                        <span className="text-slate-500"> ({course.reviewsCount})</span>
                      </span>
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">{course.difficulty}</span>
                    </div>

                    <div>
                      <h3 className="line-clamp-2 text-base font-bold text-white group-hover:text-indigo-200 transition-colors">{course.title}</h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">{course.subtitle}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-3 text-center text-[11px] text-slate-400">
                      <span>⏱ {course.duration}</span>
                      <span>📚 {lessonCounts[course.id] ?? course.lessonsCount} ትምህርት</span>
                      <span>👥 {course.studentsCount}</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <img
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/cover-default.svg"; }}
                          src={course.instructor.avatar}
                          alt={course.instructor.name}
                          className="h-8 w-8 shrink-0 rounded-full border border-indigo-400/30 object-cover"
                        />
                        <span className="truncate text-xs text-slate-300">{course.instructor.name}</span>
                      </div>
                      <div className="text-right">
                        {course.discountPrice ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-slate-500 line-through">{isFree ? "ነፃ" : `${course.price} ETB`}</span>
                            <span className="text-sm font-black text-emerald-300">{course.discountPrice} ETB</span>
                          </div>
                        ) : (
                          <span className={`text-sm font-black ${isFree ? "text-emerald-300" : "text-white"}`}>
                            {isFree ? "ነፃ" : `${course.price} ETB`}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={course.id.startsWith("eyoslingua-") || course.id === "ai-prompt-engineering" ? `/library/${course.id}` : `/courses/${course.id}`}
                      className="block rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 py-3 text-center text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]"
                    >
                      ኮርሱን ይመልከቱ →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] py-16 text-center">
            <p className="text-sm text-slate-300">በዚህ ምድብ ወይም ፍለጋ ኮርስ አልተገኘም</p>
            <button
              onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
              className="mt-4 text-xs font-bold text-indigo-300 hover:text-white"
            >
              ሁሉንም ኮርሶች አሳይ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

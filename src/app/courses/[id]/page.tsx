/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { PAYMENTS_ENABLED } from "../../../lib/payments";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  PlayCircle, CheckCircle, ChevronDown, ChevronUp,
  Star, Clock, Users, ShieldCheck, MonitorPlay, Smartphone, Infinity as InfiniteIcon,
} from "lucide-react";

/** ለየትኞቹ ኮርሶች የትምህርት ማጫወቻ (learn page) አለ */
const LEARN_READY = ["flutter-mobile-mastery", "aviation-logistics-pro"];

/** ትምህርቶቻቸው በቤተ-መጽሐፍ ገጽ ላይ ያሉ ኮርሶች (ምዝገባው እዚህ ይቀራል) */
const LESSONS_IN_LIBRARY = ["flutter-mobile-mastery", "ai-prompt-engineering"];

/** ይዘቱ ገና ያልተዘጋጀ ኮርሶች — ምዝገባ ይዘጋል */
const COMING_SOON = ["aviation-logistics-pro"];

// --- Types ---
interface Lesson {
  id: string;
  title: string;
  duration: string;
  isFreePreview: boolean;
}

interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CourseDetail {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  whatYouWillLearn: string[];
  thumbnail: string;
  category: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewsCount: number;
  studentsCount: number;
  duration: string;
  lessonsCount: number;
  difficulty: string;
  language: string;
  instructor: {
    name: string;
    title: string;
    avatar: string;
  };
  chapters: Chapter[];
}

// --- Dynamic Courses Database (EyOS Academy Premium Data) ---
const COURSES_DB: Record<string, CourseDetail> = {
  // 1. MOBILE DEVELOPMENT COURSE
  "flutter-mobile-mastery": {
    id: "flutter-mobile-mastery",
    title: "Full-Stack Flutter & Supabase Mobile App Development",
    subtitle: "ከስልክህ ላይ ሆነህ ፕሮፌሽናል ሞባይል አፕሊኬሽኖችን መገንባት ተማር",
    description: "በአንድ ስማርት ስልክ ብቻ Flutter እና Supabaseን በመጠቀም የራስህን አፕሊኬሽኖች ገንብተህ Vercel እና App Stores ላይ የመልቀቅ ሙሉ ሂደት። ይህ ኮርስ ከጀማሪ እስከ ከፍተኛ ደረጃ ያሉ የፕሮግራሚንግ ፅንሰ ሀሳቦችን በምሳሌ ያስረዳል።",
    whatYouWillLearn: [
      "የ Flutter መሰረታዊ እና የላቁ ፅንሰ ሀሳቦችን በስፋት መረዳት",
      "Supabase Database በመጠቀም የ Backend ሲስተም ማዋቀር",
      "ያለ ኮምፒውተር በስልክ ብቻ ኮድ መፃፍ እና ቴስት ማድረግ",
      "የተጠቃሚ መረጃዎችን ደህንነቱ በተጠበቀ ሁኔታ ማስተዳደር"
    ],
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1200&auto=format&fit=crop",
    category: "Mobile Development",
    price: 0,
    rating: 4.9,
    reviewsCount: 128,
    studentsCount: 1420,
    duration: "18h 30m",
    lessonsCount: 42,
    difficulty: "Intermediate",
    language: "አማርኛ / English",
    instructor: {
      name: "Eyob Asefa",
      title: "Senior Full-Stack Developer",
      avatar: "https://ui-avatars.com/api/?name=Eyob+Asefa&background=4F46E5&color=fff"
    },
    chapters: [
      {
        id: "ch-1",
        title: "ክፍል 1: መግቢያ እና የዴቨሎፕመንት አካባቢ ማዘጋጀት",
        lessons: [
          { id: "l-1", title: "1.1 የኮርሱ መግቢያ እና የምንሰራቸው ፕሮጀክቶች", duration: "08:15", isFreePreview: true },
          { id: "l-2", title: "1.2 Flutter እና Dart በሞባይል ላይ መጫን", duration: "14:20", isFreePreview: true },
          { id: "l-3", title: "1.3 የፕሮጀክት መዋቅር እና የመጀመሪያው App", duration: "18:45", isFreePreview: false }
        ]
      },
      {
        id: "ch-2",
        title: "ክፍል 2: Supabase Database Integration",
        lessons: [
          { id: "l-4", title: "2.1 Supabase Project መፍጠር እና Schema ዲዛይን", duration: "22:10", isFreePreview: false },
          { id: "l-5", title: "2.2 Authentication እና User Profiles አሰራር", duration: "25:00", isFreePreview: false },
          { id: "l-6", title: "2.3 Realtime Data Fetching & State Management", duration: "30:15", isFreePreview: false }
        ]
      }
    ]
  },

  // 2. ARTIFICIAL INTELLIGENCE & PROMPT ENGINEERING
  "ai-prompt-engineering": {
    id: "ai-prompt-engineering",
    title: "Advanced Prompt Engineering & AI Automation",
    subtitle: "የ AI ኤጀንቶች እና Prompt Engineering ጥበብን በመማር በየዕለቱ የምትሰራቸውን ስራዎች አውቶሜት አድርግ",
    description: "በዚህ ኮርስ ውስጥ የ System Prompts፣ Chain-of-Thought እና Few-Shot Prompting የላቁ ስልቶችን በመማር ከ AI ሞዴሎች ከፍተኛ ጥራት ያለው ውጤት ማግኘት ትችላለህ። በተጨማሪም OpenAI APIs እና Supabaseን በማገናኘት ብጁ የ AI አውቶሜሽን አፕሊኬሽኖችን መገንባት ታጠናለህ።",
    whatYouWillLearn: [
      "የ System Prompts፣ Chain-of-Thought እና Few-Shot Prompting የላቁ ስልቶች",
      "በ AI Image & Video Generators (Midjourney, Sora, Runway) ከፍተኛ ጥራት ያላቸውን አሴቶች መፍጠር",
      "LLM APIs (OpenAI, Claude) ከትግበራዎች ጋር ማገናኘት እና አውቶሜሽን መገንባት",
      "ብጁ AI Video/Media Processing Workflows መፍጠር"
    ],
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=1200&auto=format&fit=crop",
    category: "Artificial Intelligence",
    price: 0,
    rating: 4.8,
    reviewsCount: 94,
    studentsCount: 890,
    duration: "12h 15m",
    lessonsCount: 28,
    difficulty: "All Levels",
    language: "አማርኛ / English",
    instructor: {
      name: "Sami Tech",
      title: "AI Researcher & Prompt Engineer",
      avatar: "https://ui-avatars.com/api/?name=Sami+Tech&background=8B5CF6&color=fff"
    },
    chapters: [
      {
        id: "ai-ch-1",
        title: "ክፍል 1: የመሰረታዊ እና የላቀ Prompt Architecture",
        lessons: [
          { id: "ai-l-1", title: "1.1 የ AI Prompts አወቃቀር እና System Instructions", duration: "12:30", isFreePreview: true },
          { id: "ai-l-2", title: "1.2 Few-Shot & Chain-of-Thought Prompting", duration: "18:20", isFreePreview: true },
          { id: "ai-l-3", title: "1.3 Multi-Modal AI (Text, Vision, Audio) መመሪያዎች", duration: "15:45", isFreePreview: false }
        ]
      },
      {
        id: "ai-ch-2",
        title: "ክፍል 2: AI Media & Video Generation Workflows",
        lessons: [
          { id: "ai-l-4", title: "2.1 Midjourney & RunwayML የቪዲዮ አኒሜሽን ጥበብ", duration: "20:15", isFreePreview: false },
          { id: "ai-l-5", title: "2.2 Text-to-Video Prompts እና Frame Rendering Optimization", duration: "24:30", isFreePreview: false }
        ]
      },
      {
        id: "ai-ch-3",
        title: "ክፍል 3: AI Automation & API Integration",
        lessons: [
          { id: "ai-l-6", title: "3.1 OpenAI API እና Supabase Backend ማገናኘት", duration: "25:10", isFreePreview: false },
          { id: "ai-l-7", title: "3.2 AI Automated Content & Video Generation Pipeline", duration: "30:00", isFreePreview: false }
        ]
      }
    ]
  },

  // 3. AVIATION LOGISTICS, CARGO & GROUND OPERATIONS
  "aviation-logistics-pro": {
    id: "aviation-logistics-pro",
    title: "Aviation Logistics, Cargo & Ground Operations",
    subtitle: "የአየር መንገድ የካርጎ አሰራር፣ የ ULD አያያዝ፣ የበረራ ጭነት እና Ground Equipment (GSE) ኦፕሬሽን ጥልቅ ሙያዊ ስልጠና",
    description: "የአየር መንገድ የካርጎ ፍሰት (Cargo Flow)፣ የ Air Waybill (AWB) እና Manifest ሰነዶች አሰራር፣ የ ULDs (AKE, PAG, PMC) አጠቃቀም፣ የአውሮፕላን Weight & Balance፣ Hazardous Materials (HAZMAT) ደንቦች እና የ Ground Support Equipment (GSE) ደህንነቱ የተጠበቀ ኦፕሬሽን ሙሉ በሙሉ የሚያስተምር ሙያዊ ኮርስ።",
    whatYouWillLearn: [
      "የአየር መንገድ Cargo Manifest፣ Air Waybill (AWB) እና Logistics ሰነዶች አሰራር",
      "የ ULD (Unit Load Device) አይነቶች (AKE, PAG, PMC)፣ Contour እና የኮድ አጠራር ህጎች",
      "የአውሮፕላን Weight & Balance፣ Loading Plans እና Trim Sheet አሰራር",
      "የ Hazardous Materials (Dangerous Goods) ህጎች እና NOTOC አዘጋጃጀት",
      "የ Ground Support Equipment (GSE) ደህንነቱ የተጠበቀ ኦፕሬሽን እና Ramp Safety"
    ],
    thumbnail: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop",
    category: "Aviation & Logistics",
    price: 0,
    rating: 5.0,
    reviewsCount: 210,
    studentsCount: 2300,
    duration: "24h 00m",
    lessonsCount: 35,
    difficulty: "Beginner",
    language: "አማርኛ / English",
    instructor: {
      name: "Aviation Academy Team",
      title: "Senior Flight Operations Specialist",
      avatar: "https://ui-avatars.com/api/?name=Aviation+Academy&background=059669&color=fff"
    },
    chapters: [
      {
        id: "av-ch-1",
        title: "ክፍል 1: የኤርፖርት ካርጎ እና Ground Handling መግቢያ",
        lessons: [
          { id: "av-l-1", title: "1.1 የኤርፖርት ግራውንድ ኦፕሬሽን እና የካርጎ ፍሰት (Cargo Flow)", duration: "15:20", isFreePreview: true },
          { id: "av-l-2", title: "1.2 Air Waybill (AWB) እና የካርጎ ማኒፈስት (Cargo Manifest)", duration: "20:40", isFreePreview: true },
          { id: "av-l-3", title: "1.3 Cargo Acceptance and Warehouse Logistics", duration: "18:15", isFreePreview: false }
        ]
      },
      {
        id: "av-ch-2",
        title: "ክፍል 2: ULD Naming, Contours እና Flight Loading Configurations",
        lessons: [
          { id: "av-l-4", title: "2.1 የ ULD አይነቶች (Containers & Pallets: AKE, PAG, PMC)", duration: "24:15", isFreePreview: false },
          { id: "av-l-5", title: "2.2 ULD Identification Code, Contour & Maximum Gross Weight", duration: "22:00", isFreePreview: false },
          { id: "av-l-6", title: "2.3 የአውሮፕላን Weight & Balance እና Loading Configuration", duration: "28:30", isFreePreview: false },
          { id: "av-l-7", title: "2.4 Trim Sheet አሰራር እና የሎድ ፕላን (Loading Plan) ንባብ", duration: "26:40", isFreePreview: false }
        ]
      },
      {
        id: "av-ch-3",
        title: "ክፍል 3: Dangerous Goods (HAZMAT) & NOTOC",
        lessons: [
          { id: "av-l-8", title: "3.1 የ Dangerous Goods Classifications (IATA DGR)", duration: "21:10", isFreePreview: false },
          { id: "av-l-9", title: "3.2 NOTOC (Notice to Captain) ዝግጅት እና የካፕቴን ፈርማ", duration: "19:50", isFreePreview: false }
        ]
      },
      {
        id: "av-ch-4",
        title: "ክፍል 4: Ground Support Equipment (GSE) & Ramp Safety",
        lessons: [
          { id: "av-l-10", title: "4.1 የ GSE መሳሪያዎች (High Loaders, Tug Tractors, Belt Loaders) ኦፕሬሽን", duration: "25:00", isFreePreview: false },
          { id: "av-l-11", title: "4.2 የ Ramp Safety ደንቦች እና Aircraft Safety Zone", duration: "19:45", isFreePreview: false },
          { id: "av-l-12", title: "4.3 FOD (Foreign Object Debris) Prevention and Aircraft Arrival/Departure", duration: "23:10", isFreePreview: false }
        ]
      }
    ]
  }
};

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = String(params.id ?? "");
  const course = COURSES_DB[courseId];

  const [activeChapter, setActiveChapter] = useState<string | null>(course?.chapters[0]?.id ?? null);
  const [enrollMsg, setEnrollMsg] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  // ገጹ ሲከፈት ቀድሞ የተመዘገበ ከሆነ «ተመዝግበዋል» ያሳያል
  useEffect(() => {
    let cancelled = false;
    fetch("/api/user/profile", { method: "GET" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.enrolledCourses?.some((c: { id: string }) => c.id === courseId)) {
          setIsEnrolled(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  // ትምህርቶቹ በቤተ-መጽሐፍ ገጽ ላይ ናቸው — ወደዚያ ይዛወራል
  useEffect(() => {
    if (courseId === "ai-prompt-engineering") router.replace("/library/ai-prompt-engineering");
  }, [courseId, router]);

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#090d16] px-6 pt-24 text-center text-white">
        <p className="text-lg font-bold">ይህ ኮርስ አልተገኘም</p>
        <p className="max-w-sm text-sm text-slate-400">ሊንኩ ተሳስቶ ወይም ኮርሱ ተቀይሮ ሊሆን ይችላል።</p>
        <Link href="/courses" className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">
          ወደ ኮርሶች ዝርዝር
        </Link>
      </div>
    );
  }

  const hasLearnPage = LEARN_READY.includes(course.id);
  const priceLabel = course.price === 0 ? "ነፃ" : `${course.price} ETB`;

  const handleEnroll = async () => {
    setIsEnrolling(true);
    setEnrollMsg(null);
    try {
      const res = await fetch(`/api/courses/${course.id}/checkout`, { method: "POST" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEnrollMsg(data.error || "ምዝገባው አልተሳካም፤ እንደገና ይሞክሩ።");
        return;
      }
      if (data.checkoutUrl) {
        // ወደ ክፍያ ገጽ ይወስዳል፤ ከተከፈለ በኋላ /api/payments/verify ያረጋግጣል
        window.location.href = data.checkoutUrl;
        return;
      }
      setIsEnrolled(true);
      setEnrollMsg("ተመዝግበዋል — ኮርሱን ከዳሽቦርድ ማየት ይችላሉ።");
    } catch {
      setEnrollMsg("ግንኙነት ችግር አጋጥሟል፤ እንደገና ይሞክሩ።");
    } finally {
      setIsEnrolling(false);
    }
  };

  const comingSoon = COMING_SOON.includes(course.id);
  const paymentsOff = course.price > 0 && !PAYMENTS_ENABLED;
  // የትምህርት ብዛት ከDB (ካለ)፤ ካልሆነ የቋሚው ዋጋ ይቀራል
  const [liveCounts, setLiveCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog/counts")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, number>) => {
        if (!cancelled && data && typeof data === "object") setLiveCounts(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const enrollLabel = comingSoon
    ? "በቅርቡ ይገኛል"
    : isEnrolling
    ? "በመመዝገብ ላይ…"
    : isEnrolled
      ? "✓ ተመዝግበዋል"
      : paymentsOff
        ? "ክፍያ በቅርቡ ይጀመራል"
        : course.price === 0
          ? "ነፃ ይመዝገቡ"
          : "አሁኑኑ ይመዝገቡ";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060a14] pb-28 text-slate-200 md:pb-16">
      <div className="pointer-events-none absolute -top-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-indigo-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 -right-44 h-[26rem] w-[26rem] rounded-full bg-fuchsia-600/10 blur-[130px]" />

      {/* ─── HERO ─── */}
      <section className="relative border-b border-white/10 pt-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-12 sm:px-6 lg:grid-cols-5 lg:items-center">
          <div className="space-y-6 lg:col-span-3">
            <Link href="/courses" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white">
              ← ወደ ኮርሶች ዝርዝር
            </Link>
            <span className="inline-block rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-200">
              {course.category}
            </span>
            <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{course.title}</h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">{course.subtitle}</p>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-current" /> {course.rating} <span className="text-amber-200/60">({course.reviewsCount})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">
                <Users className="h-3.5 w-3.5 text-indigo-300" /> {course.studentsCount.toLocaleString()} ተማሪዎች
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">
                <Clock className="h-3.5 w-3.5 text-indigo-300" /> {course.duration}
              </span>
              <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">{course.difficulty}</span>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <img
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/cover-default.svg"; }}
                src={course.instructor.avatar}
                alt={course.instructor.name}
                className="h-12 w-12 rounded-full border-2 border-indigo-400/40 object-cover"
              />
              <div>
                <p className="text-sm font-bold text-white">{course.instructor.name}</p>
                <p className="text-xs text-slate-400">{course.instructor.title}</p>
              </div>
            </div>
          </div>

          <div className="relative hidden overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-indigo-900/30 lg:col-span-2 lg:block">
            <img
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/cover-default.svg"; }}
              src={course.thumbnail}
              alt={course.title}
              className="aspect-video w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600/90 shadow-xl shadow-indigo-600/40">
                <PlayCircle className="ml-1 h-8 w-8 text-white" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3">
        <div className="space-y-12 lg:col-span-2">
          {/* What you'll learn */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="mb-6 text-xl font-black text-white">ከዚህ ኮርስ ምን ይማራሉ?</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {course.whatYouWillLearn.map((item, idx) => (
                <div key={idx} className="flex gap-3 rounded-2xl bg-black/20 p-4">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span className="text-sm leading-relaxed text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Description */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-white">ስለ ኮርሱ</h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-400">{course.description}</p>
          </section>

          {/* Syllabus */}
          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-black text-white">የኮርሱ ይዘት</h2>
              <span className="text-xs text-slate-400">{(liveCounts[course.id] || course.lessonsCount)} ትምህርቶች • {course.duration}</span>
            </div>
            <div className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
              {LESSONS_IN_LIBRARY.includes(course.id) ? (
                <Link href={`/library/${course.id}`} className="block p-5 text-sm font-bold text-indigo-200 hover:bg-white/[0.04]">
                  ትምህርቶቹን ሙሉ ዝርዝር ቤተ-መጽሐፍ ውስጥ ይመልከቱ →
                </Link>
              ) : course.chapters.map((chapter) => {
                const open = activeChapter === chapter.id;
                return (
                  <div key={chapter.id}>
                    <button
                      onClick={() => setActiveChapter(open ? null : chapter.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-white/[0.04]"
                    >
                      <span className="flex items-center gap-3">
                        {open ? <ChevronUp className="h-5 w-5 text-indigo-300" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
                        <span className="text-sm font-bold text-slate-100 sm:text-base">{chapter.title}</span>
                      </span>
                      <span className="hidden text-xs text-slate-500 sm:block">{chapter.lessons.length} ትምህርቶች</span>
                    </button>

                    {open && (
                      <ul className="space-y-1 bg-black/20 px-4 pb-4 sm:px-12">
                        {chapter.lessons.map((lesson) => (
                          <li key={lesson.id} className="group flex items-center justify-between gap-3 rounded-xl p-3 hover:bg-white/[0.04]">
                            <span className="flex min-w-0 items-center gap-3">
                              <PlayCircle className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-indigo-300" />
                              <span className="truncate text-sm text-slate-300 group-hover:text-white">{lesson.title}</span>
                              {lesson.isFreePreview && (
                                <span className="hidden shrink-0 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-block">
                                  ነፃ ቅምሻ
                                </span>
                              )}
                            </span>
                            <span className="shrink-0 text-xs text-slate-500">{lesson.duration}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* ─── ENROLL CARD ─── */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 space-y-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <div className="lg:hidden overflow-hidden rounded-2xl border border-white/10">
              <img
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/cover-default.svg"; }}
                src={course.thumbnail}
                alt={course.title}
                className="aspect-video w-full object-cover"
              />
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">ዋጋ</p>
              <div className="mt-1 flex items-end gap-3">
                <span className="text-4xl font-black text-white">{priceLabel}</span>
                {course.discountPrice && (
                  <span className="mb-1 text-base text-slate-500 line-through">{priceLabel}</span>
                )}
              </div>
            </div>

            <button
              onClick={handleEnroll}
              disabled={comingSoon || isEnrolling || isEnrolled || paymentsOff}
              className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:from-indigo-500 hover:to-fuchsia-500 active:scale-[0.98] disabled:opacity-60"
            >
              {enrollLabel}
            </button>
            {enrollMsg && <p className="text-center text-xs text-amber-300">{enrollMsg}</p>}

            {isEnrolled && (
              <div className="space-y-2">
                {hasLearnPage && (
                  <Link href={LESSONS_IN_LIBRARY.includes(course.id) ? `/library/${course.id}` : `/courses/${course.id}/learn`} className="block rounded-2xl bg-emerald-600 py-3 text-center text-sm font-bold text-white hover:bg-emerald-500">
                    ትምህርት ጀምር →
                  </Link>
                )}
                <Link href="/dashboard" className="block rounded-2xl border border-emerald-400/30 bg-emerald-500/10 py-3 text-center text-sm font-bold text-emerald-200 hover:bg-emerald-500/20">
                  ወደ ዳሽቦርድ →
                </Link>
              </div>
            )}

            {LESSONS_IN_LIBRARY.includes(course.id) && (
              <Link
                href={`/library/${course.id}`}
                className="block rounded-2xl border border-indigo-400/30 bg-indigo-500/10 py-3 text-center text-sm font-bold text-indigo-200 hover:bg-indigo-500/20"
              >
                ትምህርቶቹን ቤተ-መጽሐፍ ውስጥ ይመልከቱ →
              </Link>
            )}

            <div className="space-y-3 border-t border-white/10 pt-6">
              <p className="text-sm font-bold text-white">ይህ ኮርስ የሚያካትታቸው</p>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-3"><MonitorPlay className="h-4 w-4 text-indigo-300" /> {course.duration} የቪዲዮ ትምህርት</li>
                <li className="flex items-center gap-3"><Smartphone className="h-4 w-4 text-indigo-300" /> በስልክ እና በኮምፒውተር ይሰራል</li>
                <li className="flex items-center gap-3"><InfiniteIcon className="h-4 w-4 text-indigo-300" /> የዕድሜ ልክ አክሰስ</li>
                <li className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-indigo-300" /> የብቃት ማረጋገጫ ሰርተፊኬት</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* ─── MOBILE STICKY ENROLL BAR ─── */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0a0f1d]/95 px-4 py-3 backdrop-blur-2xl lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-slate-400">ዋጋ</p>
            <p className="text-base font-black text-white">{priceLabel}</p>
          </div>
          <button
            onClick={handleEnroll}
            disabled={comingSoon || isEnrolling || isEnrolled || paymentsOff}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-3 text-xs font-bold text-white disabled:opacity-60"
          >
            {enrollLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

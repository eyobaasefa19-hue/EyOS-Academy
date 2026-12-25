import { notFound } from "next/navigation";
import content from "../../../data/eyoslingua.json";
import EnrollButton from "./EnrollButton";
import Reveal from "./Reveal";
import VocabSearch from "./VocabSearch";
import LessonDoneButton from "./LessonDoneButton";
import { getCurrentProfile } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

type Unit = { title: string; level: string; am: string; explain: string; example: string; question: string; answer: string; options: string[] };
type Word = { word: string; meaning: string; pos: string; level: string; category: string; example: string };

const META: Record<string, { title: string; subtitle: string }> = {
  "eyoslingua-grammar": { title: "English Grammar Essentials", subtitle: "33 የሰዋስው ክፍሎች" },
  "eyoslingua-vocabulary": { title: "Core English Vocabulary Builder", subtitle: "90 አስፈላጊ ቃላት" },
  "eyoslingua-lessons": { title: "Everyday English Lessons", subtitle: "83 የትምህርት ክፍሎች" },
  "ai-prompt-engineering": { title: "AI Prompt Engineering", subtitle: "13 ትምህርቶች — ከመሠረታዊ እስከ የላቀ" },
  "flutter-mobile-mastery": { title: "Full-Stack Flutter & Supabase", subtitle: "6 ትምህርቶች — ከመጫን እስከ ቅጽበታዊ ዳታ" },
};

type VocabRow = { word?: string; meaning?: string; example?: string };
type ExampleRow = { type?: string; prompt?: string; explanation?: string };
type QuizRow = { question: string; options: string[]; answer: number; explanation?: string };
type ExerciseRow = { instruction: string; sampleAnswer?: string } | null;

function parseLessonContent(raw: string | null) {
  try {
    const o = JSON.parse(raw || "{}");
    return {
      description: typeof o.description === "string" ? o.description : "",
      objectives: Array.isArray(o.objectives) ? (o.objectives as string[]) : [],
      grammar: Array.isArray(o.grammar) ? (o.grammar as string[]) : [],
      vocab: Array.isArray(o.vocab) ? (o.vocab as VocabRow[]) : [],
      examples: Array.isArray(o.examples) ? (o.examples as ExampleRow[]) : [],
      exercise: (o.exercise || null) as ExerciseRow,
      commonMistakes: Array.isArray(o.commonMistakes) ? (o.commonMistakes as string[]) : [],
      quiz: Array.isArray(o.quiz) ? (o.quiz as QuizRow[]) : [],
    };
  } catch {
    return {
      description: "", objectives: [] as string[], grammar: [] as string[], vocab: [] as VocabRow[],
      examples: [] as ExampleRow[], exercise: null as ExerciseRow, commonMistakes: [] as string[], quiz: [] as QuizRow[],
    };
  }
}

export default async function LibraryCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = META[slug];
  if (!meta) notFound();

  const grammar = content.grammar as Unit[];
  const vocab = content.vocab as Word[];

  // «Everyday English» ትምህርቶች ከDB + የአሁኑ ተጠቃሚ ሂደት
  let dbLessons: { id: string; title: string; chapterTitle: string | null; order: number; content: string | null }[] = [];
  const doneIds = new Set<string>();
  const DB_LESSON_SLUGS = ["eyoslingua-lessons", "ai-prompt-engineering", "flutter-mobile-mastery"];
  if (DB_LESSON_SLUGS.includes(slug)) {
    const course = await prisma.course.findUnique({ where: { slug }, select: { id: true } });
    if (course) {
      dbLessons = await prisma.lesson.findMany({
        where: { courseId: course.id },
        orderBy: { order: "asc" },
        select: { id: true, title: true, chapterTitle: true, order: true, content: true },
      });
      const me = await getCurrentProfile();
      if (me && dbLessons.length) {
        const rows = await prisma.lessonProgress.findMany({
          where: { userId: me.id, isCompleted: true, lessonId: { in: dbLessons.map((l) => l.id) } },
          select: { lessonId: true },
        });
        rows.forEach((r) => doneIds.add(r.lessonId));
      }
    }
  }

  return (
    <main className="relative mx-auto max-w-4xl space-y-8 overflow-hidden px-4 pb-20 pt-24 text-slate-200 sm:px-6">
      <div className="pointer-events-none absolute -top-40 -left-40 h-[26rem] w-[26rem] rounded-full bg-indigo-600/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 -right-40 h-[22rem] w-[22rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      {/* ─── HEADER ─── */}
      <header className="relative space-y-5 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 shadow-2xl backdrop-blur-2xl sm:p-8">
        <a href="/courses" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white">← ኮርሶች</a>
        <div className="space-y-2">
          <span className="inline-block rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-indigo-200">
            {slug === "flutter-mobile-mastery" ? "Mobile Dev" : slug === "ai-prompt-engineering" ? "AI Tech" : "English Lessons"}
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">{meta.title}</h1>
          <p className="text-sm text-slate-400">{meta.subtitle}</p>
        </div>
        <div>
          {slug === "flutter-mobile-mastery" ? (
            // ከፋይ ኮርስ: ምዝገባና ክፍያ በኮርሱ ዝርዝር ገጽ ላይ ብቻ
            <a
              href="/courses/flutter-mobile-mastery"
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-fuchsia-500"
            >
              ኮርሱን ይመዝገቡ (999 ETB) →
            </a>
          ) : (
            <EnrollButton slug={slug} />
          )}
        </div>
        <p className="rounded-2xl border border-white/5 bg-black/30 p-4 text-xs leading-relaxed text-slate-400">
          💡 ምክር፦ እያንዳንዱን ክፍል አንብብ፣ ጥያቄውን ራስህ ለመመለስ ሞክር፣ ከዚያ «መልሱን አሳይ» ጠቅ አድርግ።
        </p>
      </header>

      {/* ─── GRAMMAR ─── */}
      {slug === "eyoslingua-grammar" &&
        grammar.map((u, i) => (
          <section key={i} className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-indigo-400/30">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-black text-white">
                  {i + 1}
                </span>
                <h2 className="font-bold text-white">{u.title}</h2>
              </div>
              <span className="shrink-0 rounded-full bg-indigo-500/15 px-2.5 py-1 text-[10px] font-bold text-indigo-200">{u.level}</span>
            </div>
            <p className="text-sm text-slate-300">{u.am}</p>
            <p className="text-sm leading-relaxed text-slate-400">{u.explain}</p>
            <p className="rounded-xl border-l-2 border-emerald-400 bg-emerald-500/5 px-4 py-3 text-sm italic text-emerald-300">{u.example}</p>
            <div className="space-y-3 rounded-2xl bg-black/30 p-4">
              <p className="text-sm font-semibold text-white">ጥያቄ፦ {u.question}</p>
              <ul className="list-disc space-y-1 pl-5 text-xs text-slate-400">
                {u.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <Reveal answer={u.answer} />
            </div>
          </section>
        ))}

      {/* ─── VOCABULARY ─── */}
      {slug === "eyoslingua-vocabulary" && <VocabSearch words={vocab} />}

      {/* ─── EVERYDAY LESSONS (ከDB) ─── */}
      {DB_LESSON_SLUGS.includes(slug) && (
        <section className="space-y-5">
          {dbLessons.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
              ትምህርቶቹ እየተጫኑ ነው… ካልታዩ ገጹን ዳግም ይክፈቱ።
            </p>
          )}
          {dbLessons.map((l) => {
            const c = parseLessonContent(l.content);
            const done = doneIds.has(l.id);
            return (
              <article
                key={l.id}
                id={`lesson-${l.order}`}
                className={`scroll-mt-28 space-y-4 rounded-3xl border p-6 transition ${
                  done ? "border-emerald-400/25 bg-emerald-500/[0.04]" : "border-white/10 bg-white/[0.03] hover:border-indigo-400/30"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white ${done ? "bg-emerald-500" : "bg-gradient-to-br from-indigo-500 to-fuchsia-500"}`}>
                      {l.order}
                    </span>
                    <h3 className="font-bold text-white">{l.title}</h3>
                  </div>
                  {l.chapterTitle && (
                    <span className="shrink-0 rounded-full bg-indigo-500/15 px-2.5 py-1 text-[10px] font-bold text-indigo-200">{l.chapterTitle}</span>
                  )}
                </div>

                {c.description && <p className="text-sm leading-relaxed text-slate-400">{c.description}</p>}

                {c.objectives.length > 0 && (
                  <div className="space-y-1.5 rounded-2xl border border-indigo-400/15 bg-indigo-500/[0.05] p-4">
                    <p className="text-xs font-bold text-indigo-200">🎯 ዓላማዎች</p>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {c.objectives.map((o, j) => (<li key={j}>✓ {o}</li>))}
                    </ul>
                  </div>
                )}

                {c.grammar.map((g, j) => (
                  <p key={j} className="rounded-xl bg-black/30 p-3 text-xs leading-relaxed text-slate-300">{g}</p>
                ))}

                {c.examples.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-emerald-200">📝 ምሳሌዎች</p>
                    {c.examples.map((ex, j) => (
                      <div key={j} className="rounded-xl border-l-2 border-emerald-400 bg-emerald-500/5 p-3">
                        {ex.type && <p className="text-[11px] font-bold text-emerald-300">{ex.type}</p>}
                        {ex.prompt && <p className="mt-1 text-sm italic text-slate-200">{ex.prompt}</p>}
                        {ex.explanation && <p className="mt-1 text-xs text-slate-400">{ex.explanation}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {c.vocab.length > 0 && (
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {c.vocab.map((v, j) => (
                      <li key={j} className="rounded-xl border border-white/5 bg-black/20 p-3">
                        <p className="text-sm">
                          <span className="font-semibold text-white">{v.word}</span>
                          <span className="text-emerald-300"> — {v.meaning}</span>
                        </p>
                        {v.example && <p className="mt-1 text-xs text-slate-500">{v.example}</p>}
                      </li>
                    ))}
                  </ul>
                )}

                {c.exercise && (
                  <details className="rounded-xl bg-black/30 p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-white">✍️ ልምምድ</summary>
                    <p className="mt-2 text-sm text-slate-300">{c.exercise.instruction}</p>
                    {c.exercise.sampleAnswer && (
                      <p className="mt-2 text-xs text-emerald-300">ናሙና መልስ፦ {c.exercise.sampleAnswer}</p>
                    )}
                  </details>
                )}

                {c.commonMistakes.length > 0 && (
                  <div className="space-y-1.5 rounded-2xl border border-rose-400/15 bg-rose-500/[0.04] p-4">
                    <p className="text-xs font-bold text-rose-200">⚠️ የተለመዱ ስህተቶች</p>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {c.commonMistakes.map((m, j) => (<li key={j}>• {m}</li>))}
                    </ul>
                  </div>
                )}

                {c.quiz.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-amber-200">🧠 ፈተና</p>
                    {c.quiz.map((q, j) => (
                      <details key={j} className="rounded-xl bg-black/30 p-3">
                        <summary className="cursor-pointer text-sm font-semibold text-white">{q.question}</summary>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-300">
                          {q.options.map((o) => (<li key={o}>{o}</li>))}
                        </ul>
                        <p className="mt-2 text-xs text-emerald-300">
                          ✅ መልስ፦ {q.options[q.answer]}{q.explanation ? ` — ${q.explanation}` : ""}
                        </p>
                      </details>
                    ))}
                  </div>
                )}

                <LessonDoneButton lessonId={l.id} initialDone={done} />
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

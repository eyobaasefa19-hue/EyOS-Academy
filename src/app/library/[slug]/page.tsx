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
type Lesson = { id: string; title: string; level: string; desc: string; pill: string; vocab: { word: string; meaning: string; example: string }[]; grammar: string[] };

const META: Record<string, { title: string; subtitle: string }> = {
  "eyoslingua-grammar": { title: "English Grammar Essentials", subtitle: "33 የሰዋስው ክፍሎች" },
  "eyoslingua-vocabulary": { title: "Core English Vocabulary Builder", subtitle: "90 አስፈላጊ ቃላት" },
  "eyoslingua-lessons": { title: "Everyday English Lessons", subtitle: "83 የትምህርት ክፍሎች" },
};

const groupBy = <T extends { level: string }>(items: T[]) =>
  items.reduce<Record<string, T[]>>((acc, it) => {
    (acc[it.level || "Other"] ||= []).push(it);
    return acc;
  }, {});


type VocabRow = { word?: string; meaning?: string; example?: string };
function parseLessonContent(raw: string | null) {
  try {
    const o = JSON.parse(raw || "{}");
    return {
      description: typeof o.description === "string" ? o.description : "",
      grammar: Array.isArray(o.grammar) ? (o.grammar as string[]) : [],
      vocab: Array.isArray(o.vocab) ? (o.vocab as VocabRow[]) : [],
    };
  } catch {
    return { description: "", grammar: [] as string[], vocab: [] as VocabRow[] };
  }
}

export default async function LibraryCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = META[slug];
  if (!meta) notFound();

  const grammar = content.grammar as Unit[];
  const vocab = content.vocab as Word[];
  const lessons = content.lessons as Lesson[];

  // P2-03: «Everyday English» ትምህርቶች ከDB + የአሁኑ ተጠቃሚ ሂደት
  let dbLessons: { id: string; title: string; chapterTitle: string | null; order: number; content: string | null }[] = [];
  const doneIds = new Set<string>();
  if (slug === "eyoslingua-lessons") {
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
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-slate-200">
      <header className="space-y-3">
        <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400">English Lessons</span>
        <h1 className="text-2xl md:text-3xl font-black text-white">{meta.title}</h1>
        <p className="text-sm text-slate-400">{meta.subtitle}</p>
        <EnrollButton slug={slug} />
        <p className="text-xs text-slate-500">ምክር፦ እያንዳንዱን ክፍል አንብብ፣ ጥያቄውን ራስህ ለመመለስ ሞክር፣ ከዚያ «መልሱን አሳይ» ጠቅ አድርግ።</p>
      </header>

      {slug === "eyoslingua-grammar" &&
        grammar.map((u, i) => (
          <section key={i} className="bg-[#0c1322] border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-white">{i + 1}. {u.title}</h2>
              <span className="text-[10px] px-2 py-1 rounded-full bg-indigo-500/15 text-indigo-300 font-bold">{u.level}</span>
            </div>
            <p className="text-sm text-slate-300">{u.am}</p>
            <p className="text-sm text-slate-400">{u.explain}</p>
            <p className="text-sm italic text-emerald-300">{u.example}</p>
            <div className="bg-black/30 rounded-xl p-3 space-y-2">
              <p className="text-sm font-semibold text-white">ጥያቄ፦ {u.question}</p>
              <ul className="text-xs text-slate-400 list-disc pl-5">
                {u.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <Reveal answer={u.answer} />
            </div>
          </section>
        ))}

      {slug === "eyoslingua-vocabulary" && <VocabSearch words={vocab} />}

      {slug === "eyoslingua-lessons" && (
        <section className="space-y-4">
          {dbLessons.length === 0 && (
            <p className="text-sm text-slate-400">ትምህርቶቹ እየተጫኑ ነው… ካልታዩ ገጹን ዳግም ይክፈቱ።</p>
          )}
          {dbLessons.map((l) => {
            const c = parseLessonContent(l.content);
            return (
              <article key={l.id} id={`lesson-${l.order}`} className="scroll-mt-24 bg-[#0c1322] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-white">{l.order}. {l.title}</h3>
                  {l.chapterTitle && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-indigo-500/15 text-indigo-300 font-bold">{l.chapterTitle}</span>
                  )}
                </div>
                {c.description && <p className="text-sm text-slate-400">{c.description}</p>}
                {c.grammar.map((g, j) => (
                  <p key={j} className="text-xs text-slate-300 bg-black/30 rounded-lg p-2">{g}</p>
                ))}
                {c.vocab.length > 0 && (
                  <ul className="divide-y divide-white/5">
                    {c.vocab.map((v, j) => (
                      <li key={j} className="py-2 text-sm">
                        <span className="text-white font-semibold">{v.word}</span>
                        <span className="text-emerald-300"> — {v.meaning}</span>
                        {v.example && <span className="block text-xs text-slate-500">{v.example}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                <LessonDoneButton lessonId={l.id} initialDone={doneIds.has(l.id)} />
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

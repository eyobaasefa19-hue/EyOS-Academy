import { notFound } from "next/navigation";
import content from "../../../data/eyoslingua.json";
import EnrollButton from "./EnrollButton";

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

export default function LibraryCoursePage({ params }: { params: { slug: string } }) {
  const meta = META[params.slug];
  if (!meta) notFound();

  const grammar = content.grammar as Unit[];
  const vocab = content.vocab as Word[];
  const lessons = content.lessons as Lesson[];

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-slate-200">
      <header className="space-y-3">
        <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400">English Lessons</span>
        <h1 className="text-2xl md:text-3xl font-black text-white">{meta.title}</h1>
        <p className="text-sm text-slate-400">{meta.subtitle}</p>
        <EnrollButton slug={params.slug} />
      </header>

      {params.slug === "eyoslingua-grammar" &&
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
              <p className="text-xs text-amber-300">መልስ፦ {u.answer}</p>
            </div>
          </section>
        ))}

      {params.slug === "eyoslingua-vocabulary" &&
        Object.entries(groupBy(vocab)).map(([level, words]) => (
          <section key={level} className="space-y-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-indigo-400">{level} · {words.length} ቃላት</h2>
            <div className="grid gap-2 md:grid-cols-2">
              {words.map((w) => (
                <div key={w.word} className="bg-[#0c1322] border border-white/10 rounded-xl p-4">
                  <p className="text-white font-bold">{w.word} <span className="text-[11px] text-slate-500">({w.pos})</span></p>
                  <p className="text-sm text-emerald-300">{w.meaning}</p>
                  <p className="text-xs text-slate-400 mt-1">{w.example}</p>
                </div>
              ))}
            </div>
          </section>
        ))}

      {params.slug === "eyoslingua-lessons" &&
        Object.entries(groupBy(lessons)).map(([level, items]) => (
          <section key={level} className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-indigo-400">{level} · {items.length} ክፍሎች</h2>
            {items.map((l, i) => (
              <article key={`${l.id}-${i}`} className="bg-[#0c1322] border border-white/10 rounded-2xl p-5 space-y-3">
                <h3 className="font-bold text-white">{l.title}</h3>
                {l.desc && <p className="text-sm text-slate-400">{l.desc}</p>}
                {l.grammar.map((g, j) => (
                  <p key={j} className="text-xs text-slate-300 bg-black/30 rounded-lg p-2">{g}</p>
                ))}
                {l.vocab.length > 0 && (
                  <ul className="divide-y divide-white/5">
                    {l.vocab.map((v, j) => (
                      <li key={j} className="py-2 text-sm">
                        <span className="text-white font-semibold">{v.word}</span>
                        <span className="text-emerald-300"> — {v.meaning}</span>
                        {v.example && <span className="block text-xs text-slate-500">{v.example}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </section>
        ))}
    </main>
  );
}

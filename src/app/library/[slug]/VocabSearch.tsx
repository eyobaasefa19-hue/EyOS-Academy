"use client";
import { useMemo, useState } from "react";

type Word = { word: string; meaning: string; pos: string; level: string; category: string; example: string };

/** ቃል ወይም ትርጉም በመፈለግ ዝርዝሩን ያጣራል። */
export default function VocabSearch({ words }: { words: Word[] }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return words;
    return words.filter((w) => w.word.toLowerCase().includes(t) || w.meaning.toLowerCase().includes(t));
  }, [q, words]);

  return (
    <div className="space-y-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ቃል ወይም ትርጉም ፈልግ (Search)…"
        className="w-full bg-[#0c1322] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
      />
      <p className="text-xs text-slate-500">{list.length} ቃላት</p>
      <div className="grid gap-2 md:grid-cols-2">
        {list.map((w) => (
          <div key={w.word} className="bg-[#0c1322] border border-white/10 rounded-xl p-4">
            <p className="text-white font-bold">
              {w.word} <span className="text-[11px] text-slate-500">({w.pos})</span>
            </p>
            <p className="text-sm text-emerald-300">{w.meaning}</p>
            <p className="text-xs text-slate-400 mt-1">{w.example}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

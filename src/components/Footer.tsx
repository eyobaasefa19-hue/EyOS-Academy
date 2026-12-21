"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** ለሁሉም ገጾች የሚታይ ፉተር (ኮፒራይት እና አገናኞች)። ቻት ገጹ ቦታውን ስለሚይዝ ይደበቃል። */
export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/lessons/ai-chat")) return null;

  const year = new Date().getFullYear();
  const links = [
    { href: "/dashboard", label: "ዳሽቦርድ" },
    { href: "/courses", label: "ኮርሶች" },
    { href: "/library/eyoslingua-lessons", label: "Everyday English" },
    { href: "/profile", label: "ፕሮፋይል" },
  ];

  return (
    <footer className="relative mt-20 border-t border-white/10 bg-[#050a13]/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 pt-12 pb-28 md:pb-10 grid gap-10 md:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">EyOS</span>
            <span className="text-[11px] font-semibold rounded-full border border-indigo-400/30 px-2 py-0.5 text-indigo-300">Academy</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            የእንግሊዝኛ የመማሪያ መድረክ ለአማርኛ ተናጋሪዎች — በAI የሚደገፍ፣ ግላዊ እና ለኢትዮጵያ ተማሪዎች የተሠራ።
          </p>
        </div>

        <nav aria-label="ፈጣን አገናኞች" className="grid grid-cols-2 gap-3 text-xs">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-slate-400 hover:text-white transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm font-bold text-white">በየቀኑ ትንሽ ይማሩ</p>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">ዕለታዊ ግብዎን ያሳኩ፣ streakዎን ያሳድጉ፣ XP ይሰብስቡ።</p>
          <Link href="/dashboard" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-indigo-300 hover:text-white">
            ወደ ዳሽቦርድ →
          </Link>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-slate-500">
          <p>© {year} EyOS Academy. ሁሉም መብቶች የተጠበቁ ናቸው።</p>
          <p>ለኢትዮጵያ ተማሪዎች በፍቅር የተሠራ</p>
        </div>
      </div>
    </footer>
  );
}

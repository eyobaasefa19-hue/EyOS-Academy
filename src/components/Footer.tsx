"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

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
    <footer className="relative mt-20 border-t border-white/10 bg-inset/90 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-28 pt-12 md:grid-cols-3 md:pb-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-xl font-black text-transparent">EyOS</span>
            <span className="rounded-full border border-accent/30 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">Academy</span>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-slate-400">
            የእንግሊዝኛ የመማሪያ መድረክ ለአማርኛ ተናጋሪዎች — በAI የሚደገፍ፣ ግላዊ እና ለኢትዮጵያ ተማሪዎች የተሠራ።
          </p>
        </div>

        <nav aria-label="ፈጣን አገናኞች" className="grid grid-cols-2 gap-3 text-xs">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded text-slate-400 transition-colors hover:text-white ${FOCUS}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="rounded-xl2 border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm font-bold text-white">በየቀኑ ትንሽ ይማሩ</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">ዕለታዊ ግብዎን ያሳኩ፣ streakዎን ያሳድጉ፣ XP ይሰብስቡ።</p>
          <Link href="/dashboard" className={`mt-4 inline-flex items-center gap-1 rounded text-xs font-bold text-indigo-300 hover:text-white ${FOCUS}`}>
            ወደ ዳሽቦርድ →
          </Link>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-4 text-[11px] text-slate-400 sm:flex-row">
          <p>© {year} EyOS Academy. ሁሉም መብቶች የተጠበቁ ናቸው።</p>
          <p>ለኢትዮጵያ ተማሪዎች በፍቅር የተሠራ</p>
        </div>
      </div>
    </footer>
  );
}

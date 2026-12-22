import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#060a14] px-6 text-slate-200">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[22rem] w-[22rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <div className="relative z-10 max-w-md space-y-6 text-center">
        <p className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-7xl font-black text-transparent sm:text-8xl">404</p>
        <div className="space-y-2">
          <h1 className="text-xl font-black text-white sm:text-2xl">ገጹ አልተገኘም</h1>
          <p className="text-sm leading-relaxed text-slate-400">
            የፈለጉት ገጽ ተንቀሳቅሷል፣ ተሰርዟል፣ ወይም አድራሻው ተሳስቷል።
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-fuchsia-500 sm:w-auto">
            ወደ ዳሽቦርድ
          </Link>
          <Link href="/courses" className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/[0.08] sm:w-auto">
            ኮርሶችን ይመልከቱ
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-400">404</p>
        <h1 className="text-2xl font-black text-white">ገጹ አልተገኘም</h1>
        <p className="text-sm text-slate-400">የፈለጉት ገጽ ተንቀሳቅሷል ወይም የለም።</p>
        <Link
          href="/dashboard"
          className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm"
        >
          ወደ ዳሽቦርድ ሂድ
        </Link>
      </div>
    </main>
  );
}

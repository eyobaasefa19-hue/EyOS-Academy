import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "../../lib/prisma";
import { requireAdminPage } from "../../lib/auth";
import { 
  TrendingUp, Users, BookOpen, Clock, 
  Plus, Settings, ChevronLeft, CreditCard, 
  Wallet, X, ShieldAlert 
} from "lucide-react";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ modal?: string }>;
}) {
  // 🔒 Admin ብቻ — ያልገባ → /login፣ Admin ያልሆነ → /dashboard
  await requireAdminPage();

  // ሞዳል መክፈቻና መዝጊያውን ከ URL ላይ ማንበብ
  // Next 15: searchParams async ነው
  const sp = await searchParams;
  const showModal = sp?.modal === "true";

  // --- 1. ትክክለኛ መረጃዎችን ከ ዳታቤዝ ማንበብ (Fetching Real Data) ---
  
  // ጠቅላላ ገቢ (የተጠናቀቁ ክፍያዎችን ብቻ በመደመር)
  const totalRevenueAgg = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { status: "COMPLETED" },
  });
  const totalRevenue = (totalRevenueAgg._sum.amount || 0) / 100; // ሳንቲም → ETB

  // የነቁ ተማሪዎች (ቢያንስ አንድ ኮርስ የገዙ)
  const activeStudents = await prisma.userProfile.count({
    where: { enrollments: { some: {} } },
  });

  // ጠቅላላ የተለቀቁ ኮርሶች
  const totalCourses = await prisma.course.count();

  // የሚጠበቁ ክፍያዎች (Pending)
  const pendingApprovals = await prisma.payment.count({
    where: { status: "PENDING" },
  });

  // የኮርሶች ዝርዝር እና የተማሪዎቻቸው ብዛት
  const courses = await prisma.course.findMany({
    include: {
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // የቅርብ ጊዜ ክፍያዎች (5ቱን ብቻ)
  const recentTransactions = await prisma.payment.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { user: true, course: true },
  });


  // --- 2. አዲስ ኮርስ ወደ ዳታቤዝ ማስገቢያ (Server Action) ---
  async function addCourse(formData: FormData) {
    "use server";

    // 🔒 Server Action በቀጥታ POST ሊጠራ ስለሚችል እዚህም ራሱን የቻለ ማረጋገጫ ያስፈልጋል
    await requireAdminPage();

    const ALLOWED_CATEGORIES = ["Mobile Dev", "AI Tech", "Aviation", "Web Development"];
    const title = String(formData.get("title") ?? "").trim();
    const category = String(formData.get("category") ?? "");
    const price = Number(formData.get("price"));

    if (title.length < 3 || title.length > 120) return;
    if (!ALLOWED_CATEGORIES.includes(category)) return;
    if (!Number.isFinite(price) || price < 0 || price > 1_000_000) return;

    // slug ከርዕሱ (ለምሳሌ "Python for Beginners" → "python-for-beginners")
    // ልዩ እንዲሆን ካለ -2፣ -3 ይጨመራል። ላቲን ፊደል ከሌለው የጊዜ ማህተም ይሆናል።
    const base = title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `course-${Date.now()}`;
    let slug = base;
    for (let n = 2; await prisma.course.findUnique({ where: { slug }, select: { id: true } }); n++) {
      slug = `${base}-${n}`;
    }

    // አዲሱን ኮርስ ወደ Prisma ማስገባት (slug አሁን ተካቷል)
    await prisma.course.create({
      data: {
        title,
        slug,
        category,
        price,
        description: "አዲስ ኮርስ - ማብራሪያ ገና አልገባለትም", // በ Schema ግዴታ ስለሆነ
        isPublished: true,
      },
    });

    // ገፁን አድሶ ሞዳሉን መዝጋት
    revalidatePath("/admin");
    redirect("/admin");
  }

  const stats = [
    { label: "ጠቅላላ ገቢ", value: `${totalRevenue.toLocaleString()} ETB`, tone: "from-emerald-500 to-teal-600", icon: <Wallet className="h-5 w-5 text-white" /> },
    { label: "ንቁ ተማሪዎች", value: activeStudents, tone: "from-indigo-500 to-violet-600", icon: <Users className="h-5 w-5 text-white" /> },
    { label: "የተለቀቁ ኮርሶች", value: totalCourses, tone: "from-amber-400 to-orange-500", icon: <BookOpen className="h-5 w-5 text-white" /> },
    { label: "የሚጠበቁ ክፍያዎች", value: pendingApprovals, tone: "from-fuchsia-500 to-rose-500", icon: <Clock className="h-5 w-5 text-white" /> },
  ];

  return (
    <main className="relative mx-auto max-w-6xl space-y-8 overflow-hidden px-4 pb-20 pt-24 text-slate-200 sm:px-6">
      <div className="pointer-events-none absolute -top-40 -left-40 h-[26rem] w-[26rem] rounded-full bg-indigo-600/15 blur-[120px]" />

      {/* ─── HEADER ─── */}
      <header className="relative flex flex-col gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 shadow-2xl backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-[11px] font-bold text-rose-200">
            <ShieldAlert className="h-3.5 w-3.5" /> Admin
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">የአስተዳዳሪ ዳሽቦርድ</h1>
          <p className="text-sm text-slate-400">ገቢ፣ ተማሪዎች፣ ኮርሶች እና ክፍያዎች በአንድ ቦታ</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/users" className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-slate-200 transition hover:bg-white/[0.08]">
            <Users className="h-4 w-4" /> ተጠቃሚዎች
          </Link>
          <Link href="/admin?modal=true" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-fuchsia-500">
            <Plus className="h-4 w-4" /> አዲስ ኮርስ
          </Link>
        </div>
      </header>

      {/* ─── STATS ─── */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${st.tone} shadow-lg`}>{st.icon}</span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">{st.label}</p>
              <p className="truncate text-lg font-black text-white">{st.value}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ─── COURSES ─── */}
        <section className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-black text-white"><Settings className="h-4 w-4 text-indigo-300" /> ኮርሶች</h2>
            <span className="rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-300">ጠቅላላ፡ {courses.length}</span>
          </div>
          {courses.length === 0 && <p className="py-6 text-center text-sm text-slate-400">ምንም ኮርስ አልተመዘገበም</p>}
          <div className="divide-y divide-white/5">
            {courses.map((course) => (
              <div key={course.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <h3 className="truncate text-sm font-bold text-white">{course.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-indigo-300">{course.category || "General"}</span>
                    <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {course._count.enrollments} ተማሪዎች</span>
                  </div>
                </div>
                <span className="shrink-0 self-start rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-black text-emerald-300 sm:self-auto">
                  {course.price} ETB
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ─── RECENT PAYMENTS ─── */}
        <section className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="flex items-center gap-2 text-sm font-black text-white"><CreditCard className="h-4 w-4 text-emerald-300" /> የቅርብ ክፍያዎች</h2>
          {recentTransactions.length === 0 && <p className="py-6 text-center text-sm text-slate-400">ገና ክፍያ የለም</p>}
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="space-y-2 rounded-2xl border border-white/5 bg-black/20 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-black text-white">
                      {tx.user?.fullName?.charAt(0) || tx.user?.email?.charAt(0) || "?"}
                    </span>
                    <span className="truncate text-xs font-semibold text-white">{tx.user?.fullName || tx.user?.email || "Unknown User"}</span>
                  </div>
                  <span className="shrink-0 text-sm font-black text-emerald-400">+{tx.amount / 100} ETB</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500">
                  <span className="truncate">{tx.course?.title || "Unknown Course"}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-slate-300"><CreditCard className="h-3 w-3" /> {tx.status}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ─── ADD COURSE MODAL ─── */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#0c1322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-black text-white">አዲስ ኮርስ ጨምር</h3>
              <Link href="/admin" aria-label="ዝጋ" className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></Link>
            </div>
            <form action={addCourse} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">የኮርስ ርዕስ</label>
                <input name="title" required minLength={3} maxLength={120} placeholder="ለምሳሌ፡ Python for Beginners" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">ምድብ</label>
                <select name="category" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60">
                  <option value="Mobile Dev">Mobile Dev</option>
                  <option value="AI Tech">AI Tech</option>
                  <option value="Aviation">Aviation</option>
                  <option value="Web Development">Web Development</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">ዋጋ (ETB)</label>
                <input name="price" type="number" min={0} max={1000000} step={1} required placeholder="0 = ነፃ" className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60" />
              </div>
              <div className="flex gap-3 pt-1">
                <Link href="/admin" className="flex-1 rounded-xl bg-white/5 py-2.5 text-center text-xs font-bold text-slate-300 hover:bg-white/10">ሰርዝ</Link>
                <button type="submit" className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-2.5 text-xs font-bold text-white hover:from-indigo-500 hover:to-fuchsia-500">ኮርሱን ጨምር</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/prisma";
import { requireAdminPage } from "../../../lib/auth";
import RoleButton from "./RoleButton";
import { LESSON_PACKS, type LessonItem } from "../../../lib/lesson-packs";


/** P2-02: የ Eyob Lingua ትምህርቶችን ወደ Lesson ሠንጠረዥ አስገባ (idempotent)። Admin ብቻ። */
async function seedLessons() {
  "use server";
  await requireAdminPage();
  // ሁሉም ፓኬጆች (ኮርስ slug → ትምህርቶች)። ኮርሱ DB ውስጥ ከሌለ ይዘለላል።
  for (const [slug, lessons] of Object.entries(LESSON_PACKS)) {
    const course = await prisma.course.findUnique({ where: { slug } });
    if (!course) continue;
    for (let i = 0; i < lessons.length; i++) {
      const l: LessonItem = lessons[i];
      const order = i + 1;
      const fields = {
        title: l.title,
        chapterTitle: l.level || null,
        duration: null,
        content: JSON.stringify({
          description: l.desc || "",
          objectives: l.objectives || [],
          grammar: l.grammar || [],
          vocab: l.vocab || [],
          examples: l.examples || [],
          exercise: l.exercise || null,
          commonMistakes: l.commonMistakes || [],
          quiz: l.quiz || [],
        }),
        videoUrl: null,
        order,
        isFreePreview: true,
        courseId: course.id,
      };
      const existing = await prisma.lesson.findFirst({ where: { courseId: course.id, order } });
      if (existing) {
        await prisma.lesson.update({ where: { id: existing.id }, data: fields });
      } else {
        await prisma.lesson.create({ data: fields });
      }
    }
  }
  revalidatePath("/admin/users");
}

/** P4-03: ሚና መቀየር (ADMIN / STUDENT)። ራስን ከAdmin ማውረድ አይፈቀድም። */
async function setRole(formData: FormData) {
  "use server";
  const me = await requireAdminPage();
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!id || (role !== "STUDENT" && role !== "ADMIN")) return;
  if (id === me.id && role !== "ADMIN") return;
  const before = await prisma.userProfile.findUnique({ where: { id }, select: { role: true } });
  await prisma.$transaction([
    prisma.userProfile.update({ where: { id }, data: { role } }),
    prisma.adminAuditLog.create({
      data: {
        id: randomUUID(),
        actorId: me.id,
        action: "SET_ROLE",
        targetId: id,
        before: before?.role ?? null,
        after: role,
      },
    }),
  ]);
  revalidatePath("/admin/users");
}

export default async function AdminUsersPage() {
  const me = await requireAdminPage();
  const users = await prisma.userProfile.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, email: true, fullName: true, role: true, createdAt: true },
  });

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6 text-slate-200">
      <header className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-400">Admin</p>
        <h1 className="text-2xl font-black text-white">ተጠቃሚዎችና ሚናዎች</h1>
      <a
        href="/admin/audit"
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/[0.08]"
      >
        📜 የኦዲት መዝገብ ይመልከቱ →
      </a>
        <p className="text-sm text-slate-400">ለመጨረሻዎቹ 100 ተጠቃሚዎች። ራስዎን ከAdmin ማውረድ አይቻልም።</p>
        <form action={seedLessons} className="pt-3">
          <button className="text-xs font-bold px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white">
            📚 83 የ«Everyday English» ትምህርቶችን ወደ DB አስገባ
          </button>
        </form>
      </header>

      <div className="bg-[#0c1322] border border-white/10 rounded-2xl overflow-hidden">
        <ul className="divide-y divide-white/5">
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{u.fullName || u.email}</p>
                <p className="text-xs text-slate-400 truncate">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                    u.role === "ADMIN" ? "bg-rose-500/15 text-rose-300" : "bg-slate-500/15 text-slate-300"
                  }`}
                >
                  {u.role}
                </span>
              {u.id === me.id ? (
                  <span className="text-xs text-slate-400">(እርስዎ)</span>
                ) : (
                  <RoleButton
                    id={u.id}
                    nextRole={u.role === "ADMIN" ? "STUDENT" : "ADMIN"}
                    label={u.role === "ADMIN" ? "ወደ ተማሪ ቀይር" : "Admin አድርግ"}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

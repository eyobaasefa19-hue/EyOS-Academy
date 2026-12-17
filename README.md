# EyOS Academy

የእንግሊዝኛ የመማሪያ መድረክ ለአማርኛ ተናጋሪዎች። Next.js 15 (App Router) + React 19 + Prisma + Supabase + Gemini AI + Chapa (ክፍያ)።

## ቅድመ-ሁኔታ
- Node.js 20+ እና npm
- Supabase ፕሮጀክት (Postgres + Auth)
- Gemini API key
- (ለክፍያ) Chapa secret key

## ማዋቀር
```bash
npm install
cp .env.example .env.local   # ዋጋዎችን ሙላ
npx prisma generate
npm run dev
```

## Environment variables
| ስም | ለምን | ማስታወሻ |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | public |
| `DATABASE_URL` | Prisma (pooler, port 6543) | ሚስጥር — `?pgbouncer=true` |
| `DIRECT_URL` | Prisma migrations (port 5432) | ሚስጥር |
| `GEMINI_API_KEY` | AI Tutor | server-only |
| `CHAPA_SECRET_KEY` | ክፍያ | server-only; ከሌለ ዋጋ ያላቸው ኮርሶች አይከፈሉም |

**ደንብ:** ሚስጥር ያለው ቁልፍ በፍጹም `NEXT_PUBLIC_` አይጀምርም፣ እና ወደ git አይገባም።

## ዳታቤዝ
- የመጀመሪያው ማዋቀር: `prisma/phase1.sql` (Supabase SQL Editor)።
- የኮርስ slug: `ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "slug" TEXT; CREATE UNIQUE INDEX ...` (Phase 3A)።
- የመጀመሪያ Admin: `UPDATE "UserProfile" SET role = 'ADMIN' WHERE lower(email) = lower('you@example.com');`
- RLS በ`UserProfile`፣ `Course`፣ `Lesson`፣ `LessonProgress`፣ `Enrollment`፣ `Payment`፣ `XpEvent` ላይ በርቷል።

> ⚠️ ማይግሬሽኖች ለአሁን በSQL ተተግብረዋል፤ `prisma/migrations` የለም (P6-09 ይፈታዋል)።

## ቴስት እና ግንባታ
```bash
npm run typecheck   # tsc --noEmit
npm run build       # prisma generate && next build
```

## Deploy
- `main` ላይ ማርጅ ሲደረግ Vercel ራሱ ይገነባል (production)።
- ለእያንዳንዱ ቅርንጫፍ preview ይፈጠራል።

## መዋቅር
- `src/app` — ገጾች እና API routes
- `src/lib` — auth፣ XP ledger፣ rate-limit፣ catalog፣ chapa፣ gemini
- `src/data` — የEyob Lingua ይዘት (JSON)
- `prisma/` — schema እና የSQL ማይግሬሽኖች

## ደህንነት
- ማንነት በserver (`requireUser` / `requireAdmin`)፤ client session ላይ አይመረኮዝም።
- XP በserver ብቻ፣ idempotent (`XpEvent`) እና በቀን ገደብ።
- Rate limit አሁን በmemory ነው (P1-06 ይቀይረዋል)።

## ችግር ፍለጋ
- **ቻቱ «የግንኙነት ችግር» ይላል** → `DATABASE_URL` / `GEMINI_API_KEY` ን ያረጋግጡ፤ Vercel logs ይመልከቱ።
- **ምዝገባ 404** → የቅርብ ጊዜ ቅርንጫፍ `main` ላይ መሆኑን ያረጋግጡ።
- **Build በfonts ይወድቃል** → ፎንቶች አሁን ከስርዓቱ ይመጣሉ፤ Google fetch የለም።

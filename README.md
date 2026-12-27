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

---

## 🔄 ወቅታዊ ሁኔታ (2026-12)

### ትምህርቶች (Lesson packs)
- ትምህርቶች ከ`src/data/lesson-packs/<course-slug>.json` ይመጣሉ፤ ዝርዝሩ `src/lib/lesson-packs.ts` ውስጥ ነው።
- ቅርጸቱ `lesson-pack-template.json` ላይ ይታያል (ዓላማ፣ ሰዋስው፣ ቃላት፣ ምሳሌ፣ ልምምድ፣ የተለመዱ ስህተቶች፣ ፈተና)።
- የገቡት ፓኬጆች፦ `eyoslingua-lessons` (83)፣ `ai-prompt-engineering` (13)፣ `flutter-mobile-mastery` (6)።
- ለማስገባት፦ Admin → ተጠቃሚዎችና ሚናዎች → 📚 አዝራሩን **አንድ ጊዜ** ይጫኑ። ድግግሞሽ ቢሆን ያዘምናል፣ አይባዛም።
- ⚠️ ኮርሱ DB ውስጥ **slug** ሊኖረው ይገባል (Admin የሚፈጥረው ኮርስ slug ይሰጠዋል)።
- ⚠️ ይዘቱ በአስተማሪ/ባለሙያ መከለስ አለበት (`_status` መስክ ላይ «DRAFT» ይላል)። **Aviation** ገና ይዘት የለውም።

### ክፍያ (Payments)
- `src/lib/payments.ts` → `PAYMENTS_ENABLED = false` ነው። ከፋይ ኮርሶች ምዝገባ ይዘጋል፣ ነፃ ኮርሶች ይሠራሉ።
- ሌላ የክፍያ አቅራቢ (ለምሳሌ Telebirr ወይም Chapa) ሲረጋገጥ፦ የአቅራቢውን ቁልፍ በVercel ያስገቡ → `PAYMENTS_ENABLED = true` ያድርጉ → Redeploy።
- ⚠️ ቀደም ሲል `CHAPA_SECRET_KEY` ተጠቅሞ የ`Invalid API key` ስህተት ነበር፤ ንግዱ የKYC ማረጋገጫ ገና አልጨረሰም።
- ዋጋዎች ለጊዜው ነፃ ናቸው (Flutter፣ Aviation)። ዋጋ ሲመለስ `src/lib/catalog.ts` እና የኮርስ ገጾቹን ያዘምኑ።

### ደህንነት (Security)
- የማይግሬሽን ታሪክ፦ `0_init` (መሠረት) እና `1_security_hardening` (RLS በ`_prisma_migrations`፣ `handle_new_user` ላይ EXECUTE ማንሳት፣ `search_path`)።
- ማይግሬሽን ለማድረግ **`prisma migrate dev`** ለአዲስ ለውጥ፣ **`prisma migrate deploy`** ለዳታቤዝ ማዘመን ብቻ ይጠቀሙ።
- ⚠️ Supabase «Leaked password protection» በFree ፕላን ላይ ይገኝ **የለም** (Pro ይፈልጋል)። የይለፍ ቃል ርዝማኔ 8 ተደርጓል።
- የጥያቄ ገደብ (rate limit) በDB ነው (`RateLimit` ሠንጠረዥ)። ዳታቤዙ ቢወድቅ ጥያቄዎችን **ይፈቅዳል** (fail-open)።
- API routes ሁሉ auth ወይም origin ጥበቃ አላቸው፣ ከ`payments/verify` በስተቀር (Chapa callback፣ በንድፍ)።

### አድሚን (Admin)
- `/admin` — ስታቲስቲክስ፣ ኮርሶች፣ የቅርብ ክፍያዎች፣ አዲስ ኮርስ (slug ራሱ ይፈጠራል)።
- `/admin/users` — ሚና መቀየር (ራስዎን ከAdmin ማውረድ አይቻልም)፣ የትምህርት ፓኬጆች መጫኛ።

### ቤተ-መጽሐፍ እና ኮርሶች
- `/library/<slug>` — ትምህርቶች ከDB፣ ሂደት፣ «ጨርሻለሁ» (+15 XP)፣ ፈተና፣ ልምምድ።
- `/courses/<slug>` — የኮርስ ዝርዝር፣ ምዝገባ። ትምህርቶቹ ያሏቸው ኮርሶች ወደ ቤተ-መጽሐፉ አገናኝ አላቸው።
- ሕዝብ የሚያያቸው ቁጥሮች `/api/catalog/counts` (ቁጥር ብቻ፣ ምንም የግል ዳታ የለም)።

### የሙከራ ዳታ
- የሙከራ ኮርሶች (`python-for-beginners*`) ተሰርዘዋል።
- ⚠️ `EyOS_Academy_Interview_Tracker_Filled_Sample.xlsx` **ሰው ሠራሽ** ነው፣ ለውሳኔ አትጠቀሙበት።

### ቀጣይ ሥራ (ክፍት)
1. Aviation ይዘት — ለኤርፖርት ኦፕሬሽን ባለሙያ።
2. ክፍያ — የአቅራቢ ውሳኔ (D2)።
3. Career Path — የማረጋገጫ ቃለ-መጠይቅ ውጤት ከእውነተኛ ሰዎች በኋላ ብቻ።
4. ሁሉንም ገጾች በስልክ መፈተሽ (የሙከራ ዝርዝር)።

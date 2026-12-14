-- EyOS Academy — Phase 1 migration (Supabase SQL Editor ውስጥ ማስኬድ ይቻላል)
-- ወይም በምትኩ: npx prisma db push   (schema.prisma ቀድሞ ተዘምኗል)
-- ⚠️ አልተሞከረም (Supabase project በሚጻፍበት ጊዜ hibernated ነበር) — መጀመሪያ staging/backup ላይ ያሂዱ።

BEGIN;

-- 1) Role + authId
DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('STUDENT', 'ADMIN');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "authId" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "role" "Role" NOT NULL DEFAULT 'STUDENT';
CREATE UNIQUE INDEX IF NOT EXISTS "UserProfile_authId_key" ON "UserProfile"("authId");

-- 2) XP ledger
CREATE TABLE IF NOT EXISTS "XpEvent" (
  "id"        TEXT         NOT NULL,
  "userId"    TEXT         NOT NULL,
  "source"    TEXT         NOT NULL,
  "refId"     TEXT         NOT NULL,
  "xp"        INTEGER      NOT NULL,
  "coins"     INTEGER      NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XpEvent_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "XpEvent_userId_fkey" FOREIGN KEY ("userId")
    REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "XpEvent_userId_source_refId_key" ON "XpEvent"("userId","source","refId");
CREATE INDEX IF NOT EXISTS "XpEvent_userId_source_createdAt_idx" ON "XpEvent"("userId","source","createdAt");

-- 3) ነባር ፕሮፋይሎችን ከ Supabase Auth ጋር ማሰር (በተረጋገጠ email ብቻ)
UPDATE "UserProfile" p
SET "authId" = u.id::text
FROM auth.users u
WHERE lower(u.email) = lower(p."email")
  AND u.email_confirmed_at IS NOT NULL
  AND p."authId" IS NULL;

-- 4) RLS: ሁሉም tables ለ anon/authenticated (PostgREST) ዝግ ይሆናሉ።
--    Prisma የሚገናኘው በ `postgres` role ነው (RLS ይዘላል) → መተግበሪያው አይሰበርም።
ALTER TABLE "UserProfile"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Course"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Lesson"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LessonProgress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Enrollment"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "XpEvent"        ENABLE ROW LEVEL SECURITY;
-- (ፖሊሲ ሳይጨመር = deny-all ለ anon/authenticated)

COMMIT;

-- 5) የመጀመሪያውን Admin ለመሾም (ኢሜይልህን አስገብተህ አሂድ):
-- UPDATE "UserProfile" SET "role" = 'ADMIN' WHERE lower("email") = lower('YOUR_EMAIL@example.com');

-- P1 (ደህንነት): SEC-01, SEC-02, SEC-04
-- ✅ Idempotent: ሁለተኛ ጊዜ ቢሮጥ ምንም አይቀይርም።
-- ✅ Prisma (የባለቤቱ ግንኙነት) RLS አይገድበውም፤ አፑ አይሰበርም።

-- SEC-01: የማይግሬሽን ታሪክ በREST API እንዳይነበብ
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- SEC-02: ትሪገር ተግባሩን ከREST RPC መጥራት እንዳይቻል (ትሪገሩ በራሱ ይሠራል)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- SEC-04: ሙሉ ስሞች ስላሉት search_path ቋሚ ማድረግ ደህና ነው
ALTER FUNCTION public.handle_new_user() SET search_path = '';

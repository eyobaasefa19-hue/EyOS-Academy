/**
 * የተከፈለው መጠን ከዋጋው ጋር ይስማማ? (ቁጥር ለቁጥር፤ ሳንቲም ለሳንቲም)
 * ከPrisma ነጻ — ቴስቶች ያለ ዳታቤዝ ሞተር ይሠራሉ።
 */
export function priceMatches(expectedEtb: number, paidCents: number, chapaEtb: number): boolean {
  return Math.round(expectedEtb * 100) === paidCents && Math.abs(chapaEtb - expectedEtb) < 0.01;
}

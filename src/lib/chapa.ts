/**
 * Chapa የክፍያ integration (server only)።
 * CHAPA_SECRET_KEY ከ Vercel env ይመጣል፤ በፍጹም NEXT_PUBLIC_ አታድርገው።
 */
const CHAPA_BASE = 'https://api.chapa.co/v1';

function secretKey(): string {
  const key = process.env.CHAPA_SECRET_KEY;
  if (!key) throw new Error('CHAPA_SECRET_KEY is not configured');
  return key;
}

export type InitParams = {
  amount: number;
  currency: 'ETB';
  email: string;
  firstName: string;
  lastName: string;
  txRef: string;
  returnUrl: string;
  title: string;
  description: string;
};

/** ክፍያ ይጀምራል፤ የChapa checkout URL ይመልሳል። */
export async function initializeTransaction(p: InitParams): Promise<string> {
  const res = await fetch(`${CHAPA_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: String(p.amount),
      currency: p.currency,
      email: p.email,
      first_name: p.firstName,
      last_name: p.lastName,
      tx_ref: p.txRef,
      return_url: p.returnUrl,
      customization: { title: p.title.slice(0, 16), description: p.description.slice(0, 100) },
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.status !== 'success' || !json.data?.checkout_url) {
    throw new Error(`Chapa initialize failed: ${json.message || res.status}`);
  }
  return json.data.checkout_url as string;
}

export type VerifyResult = { paid: boolean; amount: number; currency: string };

/** ግብይቱን ከChapa ያረጋግጣል። ክፍያው ከተጠናቀቀ paid=true ይመልሳል። */
export async function verifyTransaction(txRef: string): Promise<VerifyResult> {
  const res = await fetch(`${CHAPA_BASE}/transaction/verify/${encodeURIComponent(txRef)}`, {
    headers: { Authorization: `Bearer ${secretKey()}` },
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  const ok = res.ok && json.status === 'success' && json.data?.status === 'success';
  return {
    paid: ok,
    amount: Number(json.data?.amount || 0),
    currency: String(json.data?.currency || ''),
  };
}

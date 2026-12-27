/**
 * የክፍያ አቅራቢዎች ጥምር በይነገጽ (provider adapter)።
 * ቴሌብር (Telebirr) ዋናው ኢላማ ነው፤ ቻፓ (Chapa) ለጊዜው ተዘግቷል።
 *
 * ይህ ፋይል ብቻ ነው — ምንም ራውት ወይም ባህሪ አይለውጥም።
 * አቅራቢ ሲጨመር የ`PaymentProvider` ቅርጽ ይከተላል።
 */
export type PaymentRequest = {
  reference: string; // የክፍያው ልዩ መለያ
  amountEtb: number; // በብር (ከካታሎግ)
  customerPhone?: string;
  returnUrl: string;
};

export type PaymentInit = {
  redirectUrl: string; // ተማሪው የሚከፍልበት ገጽ
};

export type PaymentVerification = {
  status: 'PAID' | 'PENDING' | 'FAILED';
  reference: string;
};

export interface PaymentProvider {
  readonly name: 'telebirr' | 'chapa';
  initialize(req: PaymentRequest): Promise<PaymentInit>;
  verify(reference: string): Promise<PaymentVerification>;
}

/**
 * የአሁኑ ንቁ አቅራቢ። ክፍያ ተዘግቷል (`paymentsEnabled = false`) ከሆነ `null`።
 * ቴሌብር ሲረጋገጥ እዚህ ይጨመራል።
 */
export function activeProvider(
  paymentsEnabled: boolean,
  providers: PaymentProvider[] = [],
): PaymentProvider | null {
  if (!paymentsEnabled) return null;
  return providers[0] ?? null;
}

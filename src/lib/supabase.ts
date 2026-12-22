import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Fail-fast: Environment variables ከሌሉ ግልጽ የሆነ ስህተት (Error) በማውጣት ያስጠነቅቃል
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '⚠️ Missing Supabase environment variables! Please check your .env file for NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
  );
}

/**
 * P-AUTH: ቶከኑ በ COOKIE ውስጥ እንዲቀመጥ (ልክ እንደ መግቢያ ገጹ)።
 * ይህ ሰርቨሩ ክፍለ-ጊዜውን እንዲያይ እና Navbar ተጠቃሚውን እንዲያውቅ ያደርጋል።
 */
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

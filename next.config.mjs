// next/image የሚፈቅደው የ Supabase Storage host ብቻ (ከዚህ በፊት ማንኛውም https host ተፈቅዶ ነበር)።
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: supabaseHost ? [{ protocol: 'https', hostname: supabaseHost }] : [],
  },
};

export default nextConfig;

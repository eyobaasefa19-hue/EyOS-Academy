import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

// Noto Sans Ethiopic — ከፕሮጀክቱ ጋር ይላካል (OFL ፈቃድ)። ከGoogle ምንም የbuild-time ጥሪ የለም።
const inter = localFont({
  src: [
    { path: '../../public/fonts/Inter-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../public/fonts/Inter-Bold.ttf', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-inter',
});

const ethiopic = localFont({
  src: [
    { path: '../../public/fonts/NotoSansEthiopic-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../public/fonts/NotoSansEthiopic-Bold.ttf', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-ethiopic',
});

// ላቲን በInter፣ አማርኛ በNoto Sans Ethiopic። ቅደም ተከተሉ በstyle ላይ ነው።
const FONT_STACK = 'var(--font-inter), var(--font-ethiopic), system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif';

export const metadata: Metadata = {
  title: 'EyOS Academy - AI English Tutor',
  description: 'Personalized AI-powered English learning for Amharic speakers.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EyOS Academy',
  },
};

export const viewport: Viewport = {
  themeColor: '#050b14',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="am">
      <body className={`${inter.variable} ${ethiopic.variable} antialiased bg-[#050b14] text-slate-200`} style={{ fontFamily: FONT_STACK }}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-indigo-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm"
        >
          ወደ ዋናው ይዘት ሂድ
        </a>
        <Navbar />
        <main id="main" className="pt-20 min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

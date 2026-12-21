import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import type { Metadata, Viewport } from 'next';

// ፎንቶች ከስርዓቱ ይመጣሉ (Android ላይ Noto Sans Ethiopic አለ) — ከ Google build-time ጥገኝነት ነጻ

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
    <html lang="en">
      <body className="antialiased bg-[#050b14] text-slate-200">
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

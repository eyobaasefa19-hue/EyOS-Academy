import './globals.css';
import Navbar from '../components/Navbar';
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
        <Navbar />
        <div className="pt-20 min-h-screen">{children}</div>
      </body>
    </html>
  );
}

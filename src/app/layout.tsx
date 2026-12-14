import './globals.css';
import Navbar from '../components/Navbar';
import { Inter, Noto_Sans_Ethiopic } from 'next/font/google';
import type { Metadata, Viewport } from 'next';

// Inter ለላቲን ፊደላት፤ Noto Sans Ethiopic ለአማርኛ (Ethiopic) ፊደላት
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const ethiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-ethiopic',
  display: 'swap',
});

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
    <html lang="en" className={`${inter.variable} ${ethiopic.variable}`}>
      <body className="antialiased bg-[#050b14] text-slate-200">
        <Navbar />
        <div className="pt-20 min-h-screen">{children}</div>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from 'sonner';
import './globals.css';
import { cn } from '@/lib/utils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kedai Nyamleng — Menu Digital & Pemesanan Instan',
  description:
    'Platform Menu Digital resmi Kedai Nyamleng Malang. Pesan hidangan khas Nusantara secara instan untuk Takeaway & Delivery dengan asisten menu AI dan sinkronisasi POS realtime.',
  keywords: [
    'Kedai Nyamleng',
    'Kuliner Malang',
    'Menu Digital',
    'Pesan Makan Online Malang',
    'QRIS Dinamis',
    'AI Menu Concierge',
  ],
  authors: [{ name: 'Kedai Nyamleng Team' }],
  verification: {
    google: ['nqoF14-CdsVQa3MiJQ24c8PtYtVi4Jl4883cUcZvfsM', 'google6536e6ac080b8d5a'],
  },
  openGraph: {
    title: 'Kedai Nyamleng — Menu Digital & Pemesanan Instan',
    description:
      'Pesan makanan & minuman khas Kedai Nyamleng Malang dengan cepat untuk Takeaway & Delivery.',
    type: 'website',
    locale: 'id_ID',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={cn(inter.variable, plusJakarta.variable)}>
      <body
        suppressHydrationWarning
        className={`${inter.className} relative antialiased selection:bg-brand-500 selection:text-white bg-surface-canvas text-ink-primary min-h-screen flex flex-col`}
      >
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              '!bg-ink-primary !text-white !border !border-white/10 !rounded-2xl !shadow-ambient-lg !font-sans !text-xs !font-medium',
          }}
        />
        <SpeedInsights />
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

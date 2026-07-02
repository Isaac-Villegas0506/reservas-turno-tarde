import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { APP_TITLE } from '@/lib/app-config';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: APP_TITLE,
  description: 'Sistema de reserva de aulas de innovación pedagógica.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${inter.variable} font-sans text-on-surface antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

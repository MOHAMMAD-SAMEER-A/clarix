import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Clarix — Client-to-Team Alignment Platform',
  description:
    'Turn unstructured client calls across Google Meet, Zoom, and Microsoft Teams into crisp execution briefs, host alignment audits, and transcript-grounded catch-ups.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen font-sans antialiased selection:bg-[#6366F1]/20 selection:text-[#6366F1]`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

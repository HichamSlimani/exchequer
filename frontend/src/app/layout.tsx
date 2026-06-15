import type { Metadata } from 'next';
import { Familjen_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Familjen_Grotesk({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'EXCHEQUER - an AI-judged zero-sum grants treasury',
  description:
    'A fixed public bounty split among funded petitions by an injection-resistant AI treasurer under validator consensus on GenLayer. File a petition, earn a tier and a weight, and claim your share of the pool. No deposits, no custody.',
  openGraph: {
    title: 'EXCHEQUER',
    description:
      'A zero-sum grants treasury on GenLayer. An AI treasurer rules every petition GRANT, PARTIAL, or DENY under validator consensus; weights split a fixed bounty.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EXCHEQUER',
    description:
      'An AI-judged zero-sum grants treasury on GenLayer. Petitions split a fixed bounty by weight under validator consensus.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}

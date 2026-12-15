import '@repo/ui/styles.css';
import '@/app/globals.css';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import { QueryProvider } from '@/shared/providers/query-provider';

export const metadata: Metadata = {
  title: 'heizen',
  description: 'Accounts, projects, and the people on them.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={GeistSans.className}>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}

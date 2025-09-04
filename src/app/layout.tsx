import type {Metadata} from 'next';
import './globals.css';
import { app_name } from '@/config';
import { Toaster } from '@/components/ui/toaster';
import { VaultProvider } from '@/app/vault/context';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: app_name,
  description: 'A fresh start for your next big idea.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <VaultProvider>
            {children}
            <Toaster />
          </VaultProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

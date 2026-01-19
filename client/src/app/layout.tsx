import { AuthProvider } from '@/context/AuthContext';
import { CssBaseline } from '@mui/material';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navbar from '../components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Aplikacja Rezerwacyjna',
  description: 'Prosty system rezerwacji',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body className={inter.className}>
        <AuthProvider>
          <Navbar />
          <CssBaseline />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

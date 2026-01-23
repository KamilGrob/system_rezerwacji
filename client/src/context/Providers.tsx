'use client';

import { AxiosInterceptor } from '@/components/providers/AxiosInterceptor';
import { AuthProvider } from '@/context/AuthContext';
import { CssBaseline } from '@mui/material';
import { SnackbarProvider } from 'notistack';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SnackbarProvider maxSnack={3} autoHideDuration={3000}>
      <AuthProvider>
        <AxiosInterceptor>
          <CssBaseline />
          {children}
        </AxiosInterceptor>
      </AuthProvider>
    </SnackbarProvider>
  );
}

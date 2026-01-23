'use client';

import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
import { useRouter } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { useEffect } from 'react';

export const AxiosInterceptor = ({ children }: { children: React.ReactNode }) => {
  const { enqueueSnackbar } = useSnackbar();
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        if (error.code === 'ERR_NETWORK') {
          enqueueSnackbar('Błąd połączenia z serwerem. Sprawdź internet.', { variant: 'error' });
          return Promise.reject(error);
        }

        const status = error.response ? error.response.status : null;
        const message =
          error.response?.data?.message || error.response?.data || 'Wystąpił nieoczekiwany błąd';

        if (status >= 500) {
          enqueueSnackbar('Wystąpił błąd po stronie serwera. Spróbuj później.', {
            variant: 'error',
          });
        } else if (status === 401) {
          enqueueSnackbar('Sesja wygasła. Zaloguj się ponownie.', { variant: 'warning' });
          logout();
          return Promise.reject(error);
        } else if (status === 403) {
          enqueueSnackbar('Brak uprawnień do wykonania tej akcji.', { variant: 'error' });
        } else if (status >= 400 && status < 500) {
          const displayMsg = typeof message === 'string' ? message : 'Błąd danych wejściowych';
          enqueueSnackbar(displayMsg, { variant: 'error' });
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [enqueueSnackbar, router, logout]);

  return <>{children}</>;
};

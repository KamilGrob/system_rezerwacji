'use client';

import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/utils/api-dtos';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    switch (user.role) {
      case UserRole.Admin:
        router.push('/employees');
        break;
      case UserRole.Employee:
        router.push('/appointments');
        break;
      case UserRole.Client:
      default:
        router.push('/booking');
        break;
    }
  }, [user, loading, isAuthenticated, router]);

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <CircularProgress />
      <Typography variant="body2" color="text.secondary">
        Trwa przekierowywanie...
      </Typography>
    </Box>
  );
}

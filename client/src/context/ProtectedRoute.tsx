'use client';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/utils/api-dtos';
import { Box, CircularProgress } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }

    if (!loading && isAuthenticated && allowedRoles && !allowedRoles.includes(user!.role)) {
      router.push('/unauthorized');
    }
  }, [loading, isAuthenticated, user, router, allowedRoles]);

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  if (!isAuthenticated) return null;
  if (allowedRoles && !allowedRoles.includes(user!.role)) return null;

  return <>{children}</>;
};

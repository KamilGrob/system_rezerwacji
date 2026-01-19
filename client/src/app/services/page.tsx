'use client';

import { Services } from '@/components/services/Services';
import { ProtectedRoute } from '@/context/ProtectedRoute';
import { UserRole } from '@/utils/api-dtos';

export default function ServicesPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.Admin]}>
      <Services />
    </ProtectedRoute>
  );
}

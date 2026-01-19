'use client';

import { Appointments } from '@/components/appointments/Appointments';
import { ProtectedRoute } from '@/context/ProtectedRoute';
import { UserRole } from '@/utils/api-dtos';

export default function AppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.Admin, UserRole.Employee]}>
      <Appointments />
    </ProtectedRoute>
  );
}

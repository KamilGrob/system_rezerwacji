'use client';

import { Employees } from '@/components/employees/Employees';
import { ProtectedRoute } from '@/context/ProtectedRoute';
import { UserRole } from '@/utils/api-dtos';

export default function EmployeesPage() {
  return (
    <ProtectedRoute allowedRoles={[UserRole.Admin]}>
      <Employees />
    </ProtectedRoute>
  );
}

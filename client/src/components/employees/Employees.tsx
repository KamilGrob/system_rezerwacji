'use client';

import { useEmployees } from '@/services/hooks/useEmployees';
import { Container, Typography } from '@mui/material';
import { CreateEmployeeForm } from './CreateEmployeeForm';
import { EmployeeList } from './EmployeeList';

export const Employees = () => {
  const { employees, loading, error, addEmployee, loadMore, hasMore, loadingMore } = useEmployees();

  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Zarządzanie Kadrami
      </Typography>

      <CreateEmployeeForm onSubmit={addEmployee} loading={loading} serverError={error} />

      <EmployeeList
        employees={employees}
        loading={loading}
        loadMore={loadMore}
        hasMore={hasMore}
        loadingMore={loadingMore}
      />
    </Container>
  );
};

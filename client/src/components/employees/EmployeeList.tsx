'use client';

import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useEmployees } from '@/services/hooks/useEmployees';
import { Employee } from '@/utils/api-dtos';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { EditEmployeeDialog } from './EditEmployeeDialog';

interface EmployeeListProps {
  employees: Employee[];
  loading: boolean;
  loadMore: () => void;
  hasMore: boolean;
  loadingMore: boolean;
}

export const EmployeeList = ({
  employees,
  loading,
  loadMore,
  hasMore,
  loadingMore,
}: EmployeeListProps) => {
  const { deleteEmployee, updateEmployee } = useEmployees();

  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  const handleDeleteConfirm = async () => {
    if (employeeToDelete) {
      await deleteEmployee(employeeToDelete.id);
      setEmployeeToDelete(null);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Zespół ({employees.length})
      </Typography>

      <List>
        {loading && employees.length === 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {employees.map((emp, index) => (
          <div key={`${emp.id}-${index}`}>
            <ListItem
              secondaryAction={
                <Box>
                  <IconButton
                    edge="end"
                    aria-label="edit"
                    onClick={() => setEmployeeToEdit(emp)}
                    sx={{ mr: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={() => setEmployeeToDelete(emp)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              }
            >
              <ListItemText
                primary={`${emp.first_name} ${emp.last_name}`}
                secondary={`ID: ${emp.id}`}
              />
            </ListItem>
            <Divider />
          </div>
        ))}

        {!loading && employees.length === 0 && (
          <Typography sx={{ p: 2, textAlign: 'center' }}>Brak pracowników w bazie.</Typography>
        )}
      </List>

      {employees.length > 0 && hasMore && (
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
          <Button variant="outlined" onClick={loadMore} disabled={loadingMore} fullWidth>
            {loadingMore ? <CircularProgress size={24} /> : 'Załaduj więcej'}
          </Button>
        </Box>
      )}

      <ConfirmDialog
        open={!!employeeToDelete}
        title="Usuń pracownika"
        message={`Czy na pewno chcesz usunąć pracownika ${employeeToDelete?.first_name} ${employeeToDelete?.last_name}? Ta operacja jest nieodwracalna.`}
        confirmLabel="Usuń"
        onCancel={() => setEmployeeToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />

      <EditEmployeeDialog
        open={!!employeeToEdit}
        onClose={() => setEmployeeToEdit(null)}
        employee={employeeToEdit}
        onSave={updateEmployee}
      />
    </Paper>
  );
};

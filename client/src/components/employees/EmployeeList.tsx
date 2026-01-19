'use client';

import { Employee } from '@/utils/api-dtos';
import { Button, Divider, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';

interface EmployeeListProps {
  employees: Employee[];
  loading: boolean;
}

export const EmployeeList = ({ employees, loading }: EmployeeListProps) => {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Zespół ({employees.length})
      </Typography>
      <List>
        {loading && <Typography sx={{ p: 2 }}>Ładowanie...</Typography>}

        {employees.map((emp, index) => (
          <div key={emp.id}>
            <ListItem
              secondaryAction={
                <Button size="small" color="inherit">
                  Edytuj
                </Button>
              }
            >
              <ListItemText
                primary={`${emp.first_name} ${emp.last_name}`}
                secondary={`ID: ${emp.id}`}
              />
            </ListItem>
            {index < employees.length - 1 && <Divider />}
          </div>
        ))}

        {!loading && employees.length === 0 && (
          <Typography sx={{ p: 2 }}>Brak pracowników w bazie.</Typography>
        )}
      </List>
    </Paper>
  );
};

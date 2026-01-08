import { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Box,
  Alert,
} from '@mui/material';
import { useEmployees } from '@/services/hooks/useEmployees';

export const Employees = () => {
  const { employees, loading, error, addEmployee } = useEmployees();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName) return;

    const success = await addEmployee({ first_name: firstName, last_name: lastName });

    if (success) {
      setFirstName('');
      setLastName('');
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h5" gutterBottom>
        Zarządzanie Pracownikami
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Dodaj nowego pracownika
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Imię"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Nazwisko"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            fullWidth
          />
          <Button variant="contained" type="submit" disabled={loading}>
            Dodaj
          </Button>
        </Box>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {(error as any).response?.data || (error as any).message || 'Wystąpił błąd'}
          </Alert>
        )}
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Lista Pracowników ({employees.length})</Typography>
        <List>
          {loading && <Typography sx={{ p: 2 }}>Ładowanie...</Typography>}

          {employees.map((emp, index) => (
            <div key={emp.id}>
              <ListItem>
                <ListItemText primary={`${emp.first_name} ${emp.last_name}`} />
              </ListItem>
              {index < employees.length - 1 && <Divider />}
            </div>
          ))}

          {!loading && employees.length === 0 && (
            <Typography sx={{ p: 2 }}>Brak pracowników w bazie.</Typography>
          )}
        </List>
      </Paper>
    </Container>
  );
};

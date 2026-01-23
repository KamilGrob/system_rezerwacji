'use client';

import { CreateEmployee, DayOfWeek, ScheduleItem, UserRole } from '@/utils/api-dtos';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { ScheduleEditor } from './ScheduleEditor';

interface CreateEmployeeFormProps {
  onSubmit: (data: CreateEmployee) => Promise<boolean>;
  loading: boolean;
  serverError: any;
}

export const CreateEmployeeForm = ({ onSubmit, loading, serverError }: CreateEmployeeFormProps) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const [schedule, setSchedule] = useState<ScheduleItem[]>([
    { day_of_week: DayOfWeek.Monday, start_time: '08:00', end_time: '16:00', active: true },
    { day_of_week: DayOfWeek.Tuesday, start_time: '08:00', end_time: '16:00', active: true },
    { day_of_week: DayOfWeek.Wednesday, start_time: '08:00', end_time: '16:00', active: true },
    { day_of_week: DayOfWeek.Thursday, start_time: '08:00', end_time: '16:00', active: true },
    { day_of_week: DayOfWeek.Friday, start_time: '08:00', end_time: '16:00', active: true },
    { day_of_week: DayOfWeek.Saturday, start_time: '09:00', end_time: '14:00', active: false },
    { day_of_week: DayOfWeek.Sunday, start_time: '00:00', end_time: '00:00', active: false },
  ]);

  const handleScheduleChange = (index: number, field: keyof ScheduleItem, value: any) => {
    const newSchedule = [...schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setSchedule(newSchedule);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email) return;

    const activeSchedule = schedule
      .filter((s) => s.active)
      .map(({ day_of_week, start_time, end_time }) => ({
        day_of_week,
        start_time,
        end_time,
      }));

    const newEmployee: CreateEmployee = {
      first_name: firstName,
      last_name: lastName,
      email,
      role: isAdmin ? UserRole.Admin : UserRole.Employee,
      schedule: activeSchedule,
    };

    const success = await onSubmit(newEmployee);

    if (success) {
      setFirstName('');
      setLastName('');
      setEmail('');
      setIsAdmin(false);
      enqueueSnackbar('Pracownik dodany poprawnie', {
        variant: 'success',
      });
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h6" gutterBottom color="primary">
        Nowy Pracownik
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Imię"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Nazwisko"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Email (Login)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              helperText="Będzie służył do logowania"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Checkbox checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} />
              }
              label="Uprawnienia Administratora"
            />
          </Grid>

          <ScheduleEditor schedule={schedule} onScheduleChange={handleScheduleChange} />

          <Grid size={{ xs: 12 }}>
            <Button variant="contained" type="submit" size="large" fullWidth disabled={loading}>
              Utwórz Konto i Profil
            </Button>
          </Grid>
        </Grid>
      </Box>

      {serverError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {(serverError as any).response?.data || 'Wystąpił błąd'}
        </Alert>
      )}
    </Paper>
  );
};

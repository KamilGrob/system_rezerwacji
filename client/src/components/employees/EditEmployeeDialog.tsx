'use client';

import { useSchedules } from '@/services/hooks/useSchedules';
import { DayOfWeek, Employee, ScheduleItem } from '@/utils/api-dtos';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { ScheduleEditor } from './ScheduleEditor';

interface EditEmployeeDialogProps {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSave: (id: number, data: any) => Promise<boolean>;
}

const createDefaultSchedule = (): ScheduleItem[] => [
  { day_of_week: DayOfWeek.Monday, start_time: '08:00', end_time: '16:00', active: false },
  { day_of_week: DayOfWeek.Tuesday, start_time: '08:00', end_time: '16:00', active: false },
  { day_of_week: DayOfWeek.Wednesday, start_time: '08:00', end_time: '16:00', active: false },
  { day_of_week: DayOfWeek.Thursday, start_time: '08:00', end_time: '16:00', active: false },
  { day_of_week: DayOfWeek.Friday, start_time: '08:00', end_time: '16:00', active: false },
  { day_of_week: DayOfWeek.Saturday, start_time: '09:00', end_time: '14:00', active: false },
  { day_of_week: DayOfWeek.Sunday, start_time: '00:00', end_time: '00:00', active: false },
];

export const EditEmployeeDialog = ({
  open,
  onClose,
  employee,
  onSave,
}: EditEmployeeDialogProps) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [schedule, setSchedule] = useState<ScheduleItem[]>(createDefaultSchedule());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { schedules: fetchedSchedules, loading: loadingSchedules } = useSchedules(employee?.id);

  useEffect(() => {
    if (employee && open) {
      setFirstName(employee.first_name);
      setLastName(employee.last_name);
    }
  }, [employee, open]);

  const handleScheduleChange = (index: number, field: keyof ScheduleItem, value: any) => {
    const newSchedule = [...schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setSchedule(newSchedule);
  };

  useEffect(() => {
    if (fetchedSchedules && open) {
      const mergedSchedule = createDefaultSchedule().map((defaultSlot) => {
        const existingSlot = fetchedSchedules.find(
          (s) => s.day_of_week === defaultSlot.day_of_week
        );

        if (existingSlot) {
          return {
            ...defaultSlot,
            start_time: existingSlot.start_time,
            end_time: existingSlot.end_time,
            active: true,
          };
        }
        return defaultSlot;
      });
      setSchedule(mergedSchedule);
    }
  }, [fetchedSchedules, open]);

  const handleSubmit = async () => {
    if (!employee) return;
    setLoading(true);
    setError('');

    const activeSchedule = schedule
      .filter((s) => s.active)
      .map(({ day_of_week, start_time, end_time }) => ({
        day_of_week,
        start_time,
        end_time,
      }));

    const updateData = {
      first_name: firstName,
      last_name: lastName,
      schedule: activeSchedule,
    };

    const success = await onSave(employee.id, updateData);

    setLoading(false);
    if (success) {
      onClose();
    } else {
      setError('Nie udało się zapisać zmian.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Edytuj Pracownika</DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loadingSchedules ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ sm: 6 }}>
              <TextField
                label="Imię"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ sm: 6 }}>
              <TextField
                label="Nazwisko"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                fullWidth
              />
            </Grid>

            <ScheduleEditor schedule={schedule} onScheduleChange={handleScheduleChange} />
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Anuluj
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading || loadingSchedules}>
          {loading ? 'Zapisywanie...' : 'Zapisz'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

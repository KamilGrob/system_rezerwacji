import {
  Alert,
  Box,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/pl';

import { useAuth } from '@/context/AuthContext';
import { useAppointments } from '@/services/hooks/useAppointment';
import { useEmployees } from '@/services/hooks/useEmployees';
import { useSchedules } from '@/services/hooks/useSchedules';
import { useServices } from '@/services/hooks/useServices';
import { CreateAppointmentDto } from '@/utils/api-dtos';
import { DateTimeSlotPicker } from './DateTimeSlotPicker';

export const Booking = () => {
  const { employees } = useEmployees();
  const { services } = useServices();
  const { addAppointment } = useAppointments();
  const { user } = useAuth();

  const [formData, setFormData] = useState<CreateAppointmentDto>({
    client_name: user.name,
    client_email: user.email,
    start_date: '',
    employee_id: '',
    service_id: '',
  });

  const selectedService = services.find((s) => s.id === Number(formData.service_id));
  const [viewDate, setViewDate] = useState<Dayjs | null>(dayjs());

  const selectedEmployeeId = formData.employee_id ? Number(formData.employee_id) : undefined;
  const { schedules } = useSchedules(selectedEmployeeId);

  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleDateTimeChange = (isoDate: string) => {
    setFormData((prev) => ({ ...prev, start_date: isoDate }));
  };

  const getTimeConstraints = (date: Dayjs | null) => {
    if (!date || !schedules.length) return null;

    const dayOfWeek = date.day();
    const schedule = schedules.find((s) => s.day_of_week === dayOfWeek);

    if (!schedule) return null;

    const [startHour, startMinute] = schedule.start_time.split(':');
    const [endHour, endMinute] = schedule.end_time.split(':');

    return {
      minTime: date.hour(Number(startHour)).minute(Number(startMinute)),
      maxTime: date.hour(Number(endHour)).minute(Number(endMinute)),
    };
  };

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addAppointment({
      ...formData,
      employee_id: Number(formData.employee_id),
      service_id: Number(formData.service_id),
    });

    if (result.success) {
      setFeedback({ open: true, message: result.message, severity: 'success' });
      setFormData({
        client_name: user.name,
        client_email: user.email,
        start_date: '',
        employee_id: '',
        service_id: '',
      });
    } else {
      setFeedback({ open: true, message: result.message, severity: 'error' });
    }
  };

  const timeConstraints = getTimeConstraints(viewDate);

  const isPickerDisabled = !formData.employee_id || !formData.service_id;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">
      <Container maxWidth="md">
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Umów Wizytę
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <FormControl fullWidth required>
              <InputLabel>Usługa</InputLabel>
              <Select
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
                label="Usługa"
              >
                {services.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} ({s.price} PLN)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel>Pracownik</InputLabel>
              <Select
                name="employee_id"
                value={formData.employee_id}
                onChange={handleChange}
                label="Pracownik"
              >
                {employees.map((e) => (
                  <MenuItem key={e.id} value={e.id}>
                    {e.first_name} {e.last_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f8f9fa' }}>
              <Typography variant="h6" gutterBottom color="primary">
                Termin wizyty
              </Typography>

              <DateTimeSlotPicker
                employeeId={formData.employee_id === '' ? '' : Number(formData.employee_id)}
                serviceDuration={selectedService ? selectedService.duration : 30}
                currentDate={viewDate}
                onDateChange={setViewDate}
                onDateTimeChange={handleDateTimeChange}
                disabled={!formData.employee_id || !formData.service_id}
                minTime={timeConstraints?.minTime || null}
                maxTime={timeConstraints?.maxTime || null}
              />
              {formData.start_date && (
                <Typography sx={{ mt: 2, fontWeight: 'bold', color: 'green' }}>
                  Wybrano: {new Date(formData.start_date).toLocaleString()}
                </Typography>
              )}
            </Paper>
            <Button variant="contained" size="large" type="submit" disabled={isPickerDisabled}>
              Zarezerwuj
            </Button>
          </Box>
        </Paper>

        <Snackbar
          open={feedback.open}
          autoHideDuration={6000}
          onClose={() => setFeedback({ ...feedback, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity={feedback.severity} sx={{ width: '100%' }}>
            {feedback.message}
          </Alert>
        </Snackbar>
      </Container>
    </LocalizationProvider>
  );
};

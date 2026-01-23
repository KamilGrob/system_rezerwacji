import { Appointment, AppointmentStatus } from '@/utils/api-dtos';
import { Box, Button, Card, CardActions, CardContent, Chip, Typography } from '@mui/material';
import { useState } from 'react';

interface AppointmentCardProps {
  appointment: Appointment;
  onConfirmClick: (id: number) => void;
  onDeleteClick: (id: number) => void;
}

export const AppointmentCard = ({
  appointment,
  onConfirmClick,
  onDeleteClick,
}: AppointmentCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case AppointmentStatus.Confirmed:
        return 'success';
      case AppointmentStatus.Cancelled:
        return 'error';
      default:
        return 'warning';
    }
  };

  return (
    <Card
      variant="outlined"
      sx={{ padding: '8px', minHeight: '230px', width: '250px' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Chip
          label={appointment.status}
          color={getStatusColor(appointment.status)}
          size="small"
          variant="outlined"
          sx={{ alignSelf: 'flex-end' }}
        />
        <Typography variant="h6">{appointment.client_name}</Typography>
        <Typography color="text.secondary" gutterBottom>
          Godzina:{' '}
          {new Date(appointment.start_date).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Typography>
        <Typography variant="body2">Email: {appointment.client_email}</Typography>
        <Typography variant="body2">{`Usługa: ${appointment.service.name} (${appointment.service.duration} min)`}</Typography>
        <Typography variant="body2">
          Pracownik: {appointment.employee.first_name} {appointment.employee.last_name}
        </Typography>
      </CardContent>

      <Box sx={{ minHeight: '52px', display: 'flex', alignItems: 'end' }}>
        {isHovered && (
          <CardActions sx={{ width: '100%', justifyContent: 'space-between', padding: 0 }}>
            {appointment.status === AppointmentStatus.Pending && (
              <Button
                variant="contained"
                color="success"
                size="medium"
                onClick={() => onConfirmClick(appointment.id)}
              >
                Potwierdź
              </Button>
            )}
            {appointment.status !== AppointmentStatus.Pending && <div />}

            <Button color="inherit" size="medium" onClick={() => onDeleteClick(appointment.id)}>
              Usuń
            </Button>
          </CardActions>
        )}
      </Box>
    </Card>
  );
};

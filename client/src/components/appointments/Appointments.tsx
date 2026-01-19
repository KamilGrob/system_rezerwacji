import { Box, Divider, Grid, Typography } from '@mui/material';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { AppointmentCard } from './AppointmentCard';
import { useAppointmentsLogic } from './hooks/UseAppointmentsLogic';

export const Appointments = () => {
  const { groupedAppointments, appointments, loading, modals, actions } = useAppointmentsLogic();

  return (
    <Grid size={{ xs: 12, md: 5 }} padding={4}>
      <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
        Aktualne Rezerwacje
      </Typography>

      {appointments.length === 0 && <Typography>Brak rezerwacji.</Typography>}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {groupedAppointments.map(([dateString, daysAppointments]) => (
          <Box key={dateString}>
            <Typography variant="h6" color="primary" sx={{ mb: 2, textTransform: 'capitalize' }}>
              {dateString}
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, flexWrap: 'wrap' }}>
              {daysAppointments.map((apt) => (
                <AppointmentCard
                  key={apt.id}
                  appointment={apt}
                  onConfirmClick={modals.setUpdateId}
                  onDeleteClick={modals.setDeleteId}
                />
              ))}
            </Box>
          </Box>
        ))}
      </Box>

      <ConfirmDialog
        open={!!modals.deleteId}
        title="Usuwanie wizyty"
        message="Czy na pewno chcesz usunąć tę rezerwację? Tej operacji nie można cofnąć."
        confirmLabel="Usuń"
        cancelLabel="Zachowaj"
        disabled={loading}
        onCancel={() => modals.setDeleteId(null)}
        onConfirm={actions.handleConfirmDelete}
      />

      <ConfirmDialog
        open={!!modals.updateId}
        title="Potwierdzenie wizyty"
        message="Czy na pewno chcesz potwierdzić tą rezerwację?"
        confirmLabel="Potwierdź"
        cancelLabel="Anuluj"
        disabled={loading}
        onCancel={() => modals.setUpdateId(null)}
        onConfirm={actions.handleConfirmUpdate}
      />
    </Grid>
  );
};

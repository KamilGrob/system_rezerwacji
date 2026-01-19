import { useAppointments } from '@/services/hooks/useAppointment';
import { Appointment, AppointmentStatus } from '@/utils/api-dtos';
import { useMemo, useState } from 'react';

export const useAppointmentsLogic = () => {
  const { appointments, updateStatus, deleteAppointment } = useAppointments();

  const [updateId, setUpdateId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const groupedAppointments = useMemo(() => {
    const groups: Record<string, Appointment[]> = {};

    appointments.forEach((apt) => {
      const dateKey = new Date(apt.start_date).toLocaleDateString('pl-PL', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(apt);
    });

    return Object.entries(groups).sort((a, b) => {
      const dateA = new Date(a[1][0].start_date).getTime();
      const dateB = new Date(b[1][0].start_date).getTime();
      return dateA - dateB;
    });
  }, [appointments]);

  const handleConfirmDelete = async () => {
    if (deleteId) {
      setLoading(true);
      await deleteAppointment(deleteId);
      setDeleteId(null);
      setLoading(false);
    }
  };

  const handleConfirmUpdate = async () => {
    if (updateId) {
      setLoading(true);
      await updateStatus(updateId, AppointmentStatus.Confirmed);
      setUpdateId(null);
      setLoading(false);
    }
  };

  return {
    appointments,
    groupedAppointments,
    loading,
    modals: {
      updateId,
      setUpdateId,
      deleteId,
      setDeleteId,
    },
    actions: {
      handleConfirmDelete,
      handleConfirmUpdate,
    },
  };
};

import { fetcher } from '@/utils/api';
import { Appointment, AppointmentStatus, CreateAppointmentDto } from '@/utils/api-dtos';
import useSWR from 'swr';
import { appointmentService } from '../appointmentService';

const APPOINTMENTS_KEY = '/appointments';

export const useAppointments = () => {
  const { data, error, isLoading, mutate } = useSWR<Appointment[]>(
    `${APPOINTMENTS_KEY}?expand=employee,service`,
    fetcher
  );

  const addAppointment = async (dto: CreateAppointmentDto) => {
    try {
      await appointmentService.create(dto);
      await mutate();
      return { success: true, message: 'Wizyta umówiona pomyślnie!' };
    } catch (err: any) {
      const errorMessage = err.response?.data || 'Wystąpił błąd podczas rezerwacji.';
      return { success: false, message: errorMessage };
    }
  };

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    try {
      await appointmentService.updateStatus(id, status);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deleteAppointment = async (id: number) => {
    try {
      await appointmentService.delete(id);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  return {
    appointments: data || [],
    loading: isLoading,
    error,
    addAppointment,
    updateStatus,
    deleteAppointment,
  };
};

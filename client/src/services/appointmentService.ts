import {
  Appointment,
  AppointmentStatus,
  AvailabilitySlot,
  CreateAppointmentDto,
} from '@/utils/api-dtos';
import api from '../utils/api';

export const appointmentService = {
  getAll: async (): Promise<Appointment[]> => {
    const response = await api.get<Appointment[]>('/appointments');
    return response.data;
  },

  create: async (data: CreateAppointmentDto): Promise<Appointment> => {
    const response = await api.post<Appointment>('/appointments', data);
    return response.data;
  },

  updateStatus: async (id: number, status: AppointmentStatus): Promise<Appointment> => {
    const response = await api.patch<Appointment>(`/appointments/${id}/status`, { status });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/appointments/${id}`);
  },

  getAvailability: async (employeeId: number, date: string): Promise<AvailabilitySlot[]> => {
    const response = await api.get<AvailabilitySlot[]>(
      `/appointments/availability?employee_id=${employeeId}&date=${date}`
    );
    return response.data;
  },
};

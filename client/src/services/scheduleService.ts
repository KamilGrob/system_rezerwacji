import { CreateScheduleDto, Schedule } from '@/utils/api-dtos';
import api from '../utils/api';

export const scheduleService = {
  getByEmployeeId: async (employeeId: number): Promise<Schedule[]> => {
    const response = await api.get<Schedule[]>(`/schedules/${employeeId}`);
    return response.data;
  },

  create: async (data: CreateScheduleDto): Promise<Schedule> => {
    const response = await api.post<Schedule>('/schedules', data);
    return response.data;
  },
};

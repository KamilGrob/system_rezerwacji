import useSWR from 'swr';
import { scheduleService } from '../scheduleService';
import { CreateScheduleDto } from '@/utils/api-dtos';

export const useSchedules = (employeeId?: number) => {
  const key = employeeId ? `/schedules/${employeeId}` : null;

  const { data, error, isLoading, mutate } = useSWR(
    key, 
    () => scheduleService.getByEmployeeId(employeeId!)
  );

  const addSchedule = async (dto: CreateScheduleDto) => {
    try {
      await scheduleService.create(dto);
      await mutate(); 
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  return {
    schedules: data || [],
    loading: isLoading,
    error,
    addSchedule
  };
};
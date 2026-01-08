import useSWR from 'swr';
import { appointmentService } from '../appointmentService';

export const useAvailability = (employeeId: number | '' | undefined, date: string | null) => {
  const shouldFetch = employeeId && date;

  const key = shouldFetch ? `/appointments/availability/${employeeId}/${date}` : null;

  const { data, error, isLoading } = useSWR(key, () =>
    appointmentService.getAvailability(Number(employeeId), date!)
  );

  return {
    busySlots: data || [],
    loading: isLoading,
    error,
  };
};

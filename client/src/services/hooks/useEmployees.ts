import useSWR from 'swr';
import { employeeService } from '../employeeService';
import { Employee } from '@/utils/api-dtos';

const EMPLOYEES_KEY = '/employees';

export const useEmployees = () => {
  const { data, error, isLoading, mutate } = useSWR(
    EMPLOYEES_KEY, 
    employeeService.getAll
  );

  const addEmployee = async (newEmployee: Omit<Employee, 'id'>) => {
    try {
      await employeeService.create(newEmployee);
      
      await mutate(); 
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  return {
    employees: data || [],
    loading: isLoading,
    error,
    addEmployee
  };
};
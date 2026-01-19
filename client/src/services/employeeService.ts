import { Employee } from '@/utils/api-dtos';
import api from '../utils/api';

type CreateEmployeeDto = Omit<Employee, 'id'>;

export const employeeService = {
  getAll: async (): Promise<Employee[]> => {
    const response = await api.get<Employee[]>('/employees');
    return response.data;
  },

  create: async (data: CreateEmployeeDto): Promise<Employee> => {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },
};

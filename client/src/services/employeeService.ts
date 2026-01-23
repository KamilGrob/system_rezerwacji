import { Employee } from '@/utils/api-dtos';
import api from '../utils/api';

type CreateEmployeeDto = Omit<Employee, 'id'>;

export const employeeService = {
  getAll: async (offset: number = 0, limit: number = 20): Promise<Employee[]> => {
    const response = await api.get<Employee[]>(`/employees?limit=${limit}&offset=${offset}`);
    return response.data;
  },

  create: async (data: CreateEmployeeDto): Promise<Employee> => {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },

  update: async (id: number, data: Employee): Promise<Employee> => {
    const response = await api.put<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/employees/${id}`);
  },
};

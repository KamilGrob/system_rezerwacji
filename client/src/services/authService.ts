import api from '@/utils/api';
import { AuthResponse, Login, Register } from '@/utils/api-dtos';
export const authService = {
  login: async (data: Login): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: Register): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
};

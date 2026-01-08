import { Service } from '@/utils/api-dtos';
import useSWR from 'swr';
import { servicesService } from '../servicesService';

const SERVICES_KEY = '/services';

export const useServices = () => {
  const { data, error, isLoading, mutate } = useSWR(SERVICES_KEY, servicesService.getAll);

  const addService = async (newService: Omit<Service, 'id'>) => {
    try {
      await servicesService.create(newService);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const updateService = async (id: number, updatedData: Omit<Service, 'id'>) => {
    try {
      await servicesService.update(id, updatedData);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deleteService = async (id: number) => {
    try {
      await servicesService.delete(id);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  return {
    services: data || [],
    loading: isLoading,
    error,
    addService,
    updateService,
    deleteService,
  };
};

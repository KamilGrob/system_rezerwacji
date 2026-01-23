import { PAGE_LIMIT } from '@/utils/api-const';
import { Employee } from '@/utils/api-dtos';
import useSWRInfinite from 'swr/infinite';
import { employeeService } from '../employeeService';

const EMPLOYEES_KEY = '/employees';

const FETCH_LIMIT = PAGE_LIMIT + 1;

export const useEmployees = () => {
  const getKey = (pageIndex: number, previousPageData: Employee[]) => {
    if (previousPageData && !previousPageData.length && previousPageData.length < PAGE_LIMIT)
      return null;

    const offset = pageIndex * PAGE_LIMIT;

    return [`${EMPLOYEES_KEY}`, offset];
  };

  const { data, error, isLoading, size, setSize, mutate } = useSWRInfinite(
    getKey,
    ([url, offset]) => {
      return employeeService.getAll(offset as number, FETCH_LIMIT);
    }
  );

  const employees = data
    ? data.flatMap((page) => {
        return page.length > PAGE_LIMIT ? page.slice(0, PAGE_LIMIT) : page;
      })
    : [];

  const lastPageRaw = data?.[data.length - 1];

  const hasMore = lastPageRaw ? lastPageRaw.length > PAGE_LIMIT : false;

  const loadMore = () => {
    setSize(size + 1);
  };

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

  const updateEmployee = async (id: number, data: Omit<Employee, 'id'>) => {
    try {
      await employeeService.update(id, { ...data, id });
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteEmployee = async (id: number) => {
    try {
      await employeeService.delete(id);
      await mutate();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return {
    employees,
    loading: isLoading,
    loadingMore: isLoading && size > 1,
    error,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    loadMore,
    hasMore,
  };
};

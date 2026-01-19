import { DayOfWeek } from './api-dtos';

export const getDayName = (day: DayOfWeek): string => {
  const dayNames = {
    [DayOfWeek.Sunday]: 'Niedziela',
    [DayOfWeek.Monday]: 'Poniedziałek',
    [DayOfWeek.Tuesday]: 'Wtorek',
    [DayOfWeek.Wednesday]: 'Środa',
    [DayOfWeek.Thursday]: 'Czwartek',
    [DayOfWeek.Friday]: 'Piątek',
    [DayOfWeek.Saturday]: 'Sobota',
  };
  return dayNames[day];
};

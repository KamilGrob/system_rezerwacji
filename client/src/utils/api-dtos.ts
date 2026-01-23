export enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

export enum AppointmentStatus {
  Pending = 'PENDING',
  Confirmed = 'CONFIRMED',
  Cancelled = 'CANCELLED',
}

export interface Service {
  id: number;
  name: string;
  duration: number;
  price: string;
}

export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
}

export interface Schedule {
  id: number;
  employee_id: number;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
}

export interface Appointment {
  id: number;
  client_name: string;
  client_email: string;
  start_date: string;
  status: AppointmentStatus;
  employee_id: number;
  service_id: number;

  employee?: Employee;
  service?: Service;
}

export interface CreateAppointmentDto {
  client_name: string;
  client_email: string;
  start_date: string;
  employee_id: number | '';
  service_id: number | '';
}

export interface CreateScheduleDto {
  employee_id: number;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
}

export interface AvailabilitySlot {
  start_date: string;
  duration: number;
}

export interface User {
  id: number;
  email: string;
  role: UserRole;
  name: string;
}

export enum UserRole {
  Client = 'CLIENT',
  Employee = 'EMPLOYEE',
  Admin = 'ADMIN',
}

export interface Login {
  email: string;
  password: string;
}

export interface Register {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  role: string;
}

export interface ScheduleItem {
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  active: boolean;
}

export interface CreateEmployee {
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole.Admin | UserRole.Employee;
  schedule: Omit<ScheduleItem, 'active'>[];
}

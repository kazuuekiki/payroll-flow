import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Employee } from '../types';
import { DUMMY_EMPLOYEES } from '../data/dummyEmployees';

interface EmployeeStore {
  employees: Employee[];
  addEmployee: (emp: Employee) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getEmployee: (id: string) => Employee | undefined;
  resetToDummy: () => void;
}

export const useEmployeeStore = create<EmployeeStore>()(
  persist(
    (set, get) => ({
      employees: DUMMY_EMPLOYEES,
      addEmployee: (emp) =>
        set((state) => ({ employees: [...state.employees, emp] })),
      updateEmployee: (id, updates) =>
        set((state) => ({
          employees: state.employees.map((e) =>
            e.id === id ? { ...e, ...updates } : e,
          ),
        })),
      deleteEmployee: (id) =>
        set((state) => ({
          employees: state.employees.filter((e) => e.id !== id),
        })),
      getEmployee: (id) => get().employees.find((e) => e.id === id),
      resetToDummy: () => set({ employees: DUMMY_EMPLOYEES }),
    }),
    { name: 'payroll-employees' },
  ),
);

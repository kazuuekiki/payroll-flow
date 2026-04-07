import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Payslip } from '../types';

interface PayslipStore {
  payslips: Payslip[];
  addPayslip: (p: Payslip) => void;
  deletePayslip: (id: string) => void;
  getPayslip: (id: string) => Payslip | undefined;
  getByEmployeeId: (empId: string) => Payslip[];
}

export const usePayslipStore = create<PayslipStore>()(
  persist(
    (set, get) => ({
      payslips: [],
      addPayslip: (p) => set((state) => ({ payslips: [...state.payslips, p] })),
      deletePayslip: (id) =>
        set((state) => ({ payslips: state.payslips.filter((p) => p.id !== id) })),
      getPayslip: (id) => get().payslips.find((p) => p.id === id),
      getByEmployeeId: (empId) =>
        get().payslips.filter((p) => p.employeeId === empId),
    }),
    { name: 'payroll-payslips' },
  ),
);

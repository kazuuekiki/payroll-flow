import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { DashboardPage } from './features/dashboard/pages';
import { EmployeeListPage } from './features/employees/pages';
import { EmployeeDetailPage } from './features/employees/pages';
import { EmployeeNewPage } from './features/employees/pages';
import { EmployeeEditPage } from './features/employees/pages';
import { SalaryListPage } from './features/salary/pages';
import { PayslipListPage } from './features/payslips/pages';
import { PayslipDetailPage } from './features/payslips/pages';
import { SettingsPage } from './features/settings/pages';

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/new" element={<EmployeeNewPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
          <Route path="/salary" element={<SalaryListPage />} />
          <Route path="/payslips" element={<PayslipListPage />} />
          <Route path="/payslips/:id" element={<PayslipDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

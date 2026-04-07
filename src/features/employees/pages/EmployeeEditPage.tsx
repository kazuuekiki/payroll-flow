import { useParams, useNavigate } from 'react-router-dom';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { EmployeeForm } from '../components/EmployeeForm';

export function EmployeeEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const employee = useEmployeeStore((s) => s.employees.find((e) => e.id === id));

  if (!employee) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-xs text-slate-400">社員が見つかりません</p>
      </div>
    );
  }

  return (
    <EmployeeForm
      employee={employee}
      onDone={() => navigate(`/employees/${employee.id}`)}
    />
  );
}

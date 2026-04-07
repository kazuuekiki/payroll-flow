import { useNavigate } from 'react-router-dom';
import { EmployeeForm } from '../components/EmployeeForm';

export function EmployeeNewPage() {
  const navigate = useNavigate();
  return <EmployeeForm onDone={() => navigate('/employees')} />;
}

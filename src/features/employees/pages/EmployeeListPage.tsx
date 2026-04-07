import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Users } from 'lucide-react';
import { Card, Avatar, Badge, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { getFullName, formatMan } from '../../../utils/format';
import { calculateAnnualSalary } from '../../../utils/payroll';

export function EmployeeListPage() {
  const navigate = useNavigate();
  const employees = useEmployeeStore((s) => s.employees);
  const [keyword, setKeyword] = useState('');

  const filtered = useMemo(() => {
    if (!keyword) return employees;
    const k = keyword.toLowerCase();
    return employees.filter(
      (e) =>
        e.lastName.includes(keyword) ||
        e.firstName.includes(keyword) ||
        e.lastNameKana.includes(keyword) ||
        e.firstNameKana.includes(keyword) ||
        e.employeeNumber.toLowerCase().includes(k) ||
        e.department.includes(keyword),
    );
  }, [employees, keyword]);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <h1 className="text-sm font-bold">社員一覧</h1>
            <span className="text-emerald-100 text-[10px]">{filtered.length}名</span>
          </div>
          <Button onClick={() => navigate('/employees/new')} variant="secondary" size="sm" className="!bg-white/20 !text-white hover:!bg-white/30">
            <Plus className="w-3 h-3" />
            新規追加
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="社員名・社員番号・部署で検索"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="form-input pl-9"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
        {filtered.map((emp) => (
          <Card
            key={emp.id}
            hover
            onClick={() => navigate(`/employees/${emp.id}`)}
            className="p-3 flex flex-col items-center text-center"
          >
            <Avatar lastName={emp.lastName} firstName={emp.firstName} size="md" />
            <h3 className="text-xs font-bold text-slate-800 mt-2 truncate w-full">{getFullName(emp)}</h3>
            <p className="text-[10px] text-slate-400">{emp.employeeNumber}</p>
            <div className="flex flex-wrap gap-1 justify-center mt-1">
              <Badge variant="primary" size="sm">{emp.department}</Badge>
              <Badge variant="outline" size="sm">{emp.position}</Badge>
            </div>
            <p className="text-[10px] text-emerald-600 font-bold mt-1.5">
              年収 {formatMan(calculateAnnualSalary(emp.salary))}
            </p>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <Users className="w-12 h-12 text-slate-200 mb-2" />
          <p className="text-xs text-slate-400">該当する社員が見つかりません</p>
        </div>
      )}
    </div>
  );
}

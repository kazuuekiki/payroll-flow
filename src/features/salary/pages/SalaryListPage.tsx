import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, Users, ArrowUpDown, Download } from 'lucide-react';
import { Card, Avatar, Badge, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { calculateAnnualSalary } from '../../../utils/payroll';
import { formatYen, formatMan, getFullName } from '../../../utils/format';
import { downloadCSV } from '../../../utils/csv';

type SortKey = 'name' | 'annual' | 'base' | 'department';

export function SalaryListPage() {
  const navigate = useNavigate();
  const employees = useEmployeeStore((s) => s.employees);
  const [sortKey, setSortKey] = useState<SortKey>('annual');
  const [sortAsc, setSortAsc] = useState(false);

  const active = useMemo(() => employees.filter((e) => e.status === '在籍'), [employees]);

  const sorted = useMemo(() => {
    const list = [...active];
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name': cmp = `${a.lastName}${a.firstName}`.localeCompare(`${b.lastName}${b.firstName}`, 'ja'); break;
        case 'annual': cmp = calculateAnnualSalary(a.salary) - calculateAnnualSalary(b.salary); break;
        case 'base': cmp = a.salary.baseSalary - b.salary.baseSalary; break;
        case 'department': cmp = a.department.localeCompare(b.department, 'ja'); break;
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [active, sortKey, sortAsc]);

  const stats = useMemo(() => {
    if (active.length === 0) return { avg: 0, total: 0, max: 0, min: 0 };
    const annuals = active.map((e) => calculateAnnualSalary(e.salary));
    return {
      avg: Math.round(annuals.reduce((s, v) => s + v, 0) / annuals.length),
      total: annuals.reduce((s, v) => s + v, 0),
      max: Math.max(...annuals),
      min: Math.min(...annuals),
    };
  }, [active]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const handleExport = () => {
    const rows: (string | number)[][] = [
      ['社員番号', '氏名', '部署', '役職', '等級', '基本給', '役職手当', '住宅手当', '家族手当', '通勤手当', '賞与', '想定年収'],
      ...sorted.map((emp) => [
        emp.employeeNumber,
        getFullName(emp),
        emp.department,
        emp.position,
        emp.salary.grade,
        emp.salary.baseSalary,
        emp.salary.positionAllowance,
        emp.salary.housingAllowance,
        emp.salary.familyAllowance,
        emp.salary.commutingAllowance,
        emp.salary.bonus,
        calculateAnnualSalary(emp.salary),
      ]),
    ];
    downloadCSV('社員給与一覧.csv', rows);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4" />
            <h1 className="text-sm font-bold">給与管理</h1>
            <span className="text-emerald-100 text-[10px]">{active.length}名</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div><span className="text-emerald-100">平均</span> <span className="font-bold">{formatMan(stats.avg)}</span></div>
            <div className="w-px h-3 bg-white/20" />
            <div><span className="text-emerald-100">総額</span> <span className="font-bold">{formatMan(stats.total)}</span></div>
            <Button onClick={handleExport} variant="secondary" size="sm" className="!bg-white/20 !text-white hover:!bg-white/30">
              <Download className="w-3 h-3" />
              CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: '平均年収', value: formatMan(stats.avg), icon: TrendingUp, color: 'from-emerald-500 to-emerald-600' },
          { label: '最高年収', value: formatMan(stats.max), icon: TrendingUp, color: 'from-teal-500 to-teal-600' },
          { label: '最低年収', value: formatMan(stats.min), icon: TrendingUp, color: 'from-cyan-500 to-cyan-600' },
          { label: '総人件費', value: formatMan(stats.total), icon: Users, color: 'from-blue-500 to-blue-600' },
        ].map((s) => (
          <Card key={s.label} className="p-3">
            <div className="flex items-center gap-2">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                <s.icon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">{s.value}</p>
                <p className="text-[10px] text-slate-500">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left px-3 py-2">
                <button onClick={() => toggleSort('name')} className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5 hover:text-slate-700">
                  社員 <ArrowUpDown className="w-2.5 h-2.5" />
                </button>
              </th>
              <th className="text-left px-2 py-2 hidden md:table-cell">
                <button onClick={() => toggleSort('department')} className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5 hover:text-slate-700">
                  部署 <ArrowUpDown className="w-2.5 h-2.5" />
                </button>
              </th>
              <th className="text-center px-2 py-2 hidden lg:table-cell text-[10px] font-semibold text-slate-500">役職</th>
              <th className="text-center px-2 py-2 hidden lg:table-cell text-[10px] font-semibold text-slate-500">等級</th>
              <th className="text-right px-2 py-2">
                <button onClick={() => toggleSort('base')} className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5 hover:text-slate-700 ml-auto">
                  基本給 <ArrowUpDown className="w-2.5 h-2.5" />
                </button>
              </th>
              <th className="text-right px-2 py-2 hidden md:table-cell text-[10px] font-semibold text-slate-500">手当合計</th>
              <th className="text-right px-2 py-2 hidden md:table-cell text-[10px] font-semibold text-slate-500">賞与</th>
              <th className="text-right px-3 py-2">
                <button onClick={() => toggleSort('annual')} className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5 hover:text-slate-700 ml-auto">
                  年収 <ArrowUpDown className="w-2.5 h-2.5" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((emp) => {
              const annual = calculateAnnualSalary(emp.salary);
              const allowances =
                emp.salary.positionAllowance +
                emp.salary.housingAllowance +
                emp.salary.familyAllowance +
                emp.salary.commutingAllowance +
                emp.salary.otherAllowance;
              return (
                <tr
                  key={emp.id}
                  className="border-b border-slate-50 hover:bg-slate-50/80 cursor-pointer transition-colors"
                  onClick={() => navigate(`/employees/${emp.id}`)}
                >
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Avatar lastName={emp.lastName} firstName={emp.firstName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-800 truncate">{getFullName(emp)}</p>
                        <p className="text-[10px] text-slate-400">{emp.employeeNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2 hidden md:table-cell">
                    <Badge variant="primary" size="sm">{emp.department}</Badge>
                  </td>
                  <td className="px-2 py-2 text-center text-xs text-slate-600 hidden lg:table-cell">{emp.position}</td>
                  <td className="px-2 py-2 text-center hidden lg:table-cell">
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                      {emp.salary.grade || '-'}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right text-xs text-slate-700 font-medium">{formatYen(emp.salary.baseSalary)}</td>
                  <td className="px-2 py-2 text-right text-xs text-slate-500 hidden md:table-cell">{formatYen(allowances)}</td>
                  <td className="px-2 py-2 text-right text-xs text-slate-500 hidden md:table-cell">{formatYen(emp.salary.bonus)}</td>
                  <td className="px-3 py-2 text-right text-xs font-bold text-emerald-600">{formatYen(annual)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

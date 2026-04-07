import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Wallet, FileText, TrendingUp, ArrowRight } from 'lucide-react';
import { Card } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';
import { calculateAnnualSalary } from '../../../utils/payroll';
import { formatYen, formatMan } from '../../../utils/format';

export function DashboardPage() {
  const navigate = useNavigate();
  const employees = useEmployeeStore((s) => s.employees);
  const payslips = usePayslipStore((s) => s.payslips);

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.status === '在籍');
    const totalAnnual = active.reduce((sum, e) => sum + calculateAnnualSalary(e.salary), 0);
    const avgAnnual = active.length > 0 ? totalAnnual / active.length : 0;
    return {
      employeeCount: active.length,
      totalAnnual,
      avgAnnual,
      payslipCount: payslips.length,
    };
  }, [employees, payslips]);

  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

  return (
    <div className="space-y-3">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <p className="text-emerald-100 text-[10px] mb-0.5">{dateStr}</p>
          <h1 className="text-sm font-bold mb-0.5">PayrollFlow</h1>
          <p className="text-emerald-100 text-xs">給与計算と明細管理を効率化します</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: '在籍社員数', value: `${stats.employeeCount}名`, icon: Users, color: 'from-emerald-500 to-emerald-600' },
          { label: '総人件費(年)', value: formatMan(stats.totalAnnual), icon: Wallet, color: 'from-teal-500 to-teal-600' },
          { label: '平均年収', value: formatMan(stats.avgAnnual), icon: TrendingUp, color: 'from-cyan-500 to-cyan-600' },
          { label: '発行明細数', value: `${stats.payslipCount}件`, icon: FileText, color: 'from-blue-500 to-blue-600' },
        ].map((stat) => (
          <Card key={stat.label} className="p-3">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold text-slate-800">{stat.value}</p>
                <p className="text-[10px] text-slate-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card hover onClick={() => navigate('/employees')} className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xs font-bold text-slate-800">社員管理</h3>
              <p className="text-[10px] text-slate-500">基本情報と家族構成を編集</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </Card>
        <Card hover onClick={() => navigate('/salary')} className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-teal-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xs font-bold text-slate-800">給与管理</h3>
              <p className="text-[10px] text-slate-500">基本給・手当・賞与を管理</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </Card>
        <Card hover onClick={() => navigate('/payslips')} className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xs font-bold text-slate-800">給与明細</h3>
              <p className="text-[10px] text-slate-500">給与明細を生成・閲覧</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </Card>
      </div>

      {/* Recent payslips */}
      {payslips.length > 0 && (
        <Card className="p-4">
          <h3 className="text-xs font-bold text-slate-800 mb-3">最近の給与明細</h3>
          <div className="space-y-1">
            {payslips.slice(0, 5).map((p) => {
              const emp = employees.find((e) => e.id === p.employeeId);
              return (
                <div
                  key={p.id}
                  onClick={() => navigate(`/payslips/${p.id}`)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-700">
                      {emp ? `${emp.lastName} ${emp.firstName}` : p.employeeId}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {p.year}年{p.month}月分
                    </p>
                  </div>
                  <p className="text-xs font-bold text-emerald-600">{formatYen(p.netPay)}</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

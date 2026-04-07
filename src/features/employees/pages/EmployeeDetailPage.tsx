import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Users, Wallet, Building, Trash2 } from 'lucide-react';
import { Card, Avatar, Badge, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { getFullName, formatDate, calculateAge, formatYen, formatMan } from '../../../utils/format';
import { calculateAnnualSalary } from '../../../utils/payroll';

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const employee = useEmployeeStore((s) => s.employees.find((e) => e.id === id));
  const deleteEmployee = useEmployeeStore((s) => s.deleteEmployee);

  if (!employee) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-xs text-slate-400">社員が見つかりません</p>
      </div>
    );
  }

  const handleDelete = () => {
    if (!confirm(`${getFullName(employee)}さんを削除しますか？`)) return;
    deleteEmployee(employee.id);
    navigate('/employees');
  };

  const annual = calculateAnnualSalary(employee.salary);
  const monthlyTotal =
    employee.salary.baseSalary +
    employee.salary.positionAllowance +
    employee.salary.commutingAllowance +
    employee.salary.housingAllowance +
    employee.salary.familyAllowance +
    employee.salary.otherAllowance;

  return (
    <div className="space-y-3">
      {/* Back */}
      <button
        onClick={() => navigate('/employees')}
        className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="w-3 h-3" />
        社員一覧に戻る
      </button>

      {/* Header card */}
      <Card className="p-4">
        <div className="flex items-start gap-4">
          <Avatar lastName={employee.lastName} firstName={employee.firstName} size="lg" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-sm font-bold text-slate-800">{getFullName(employee)}</h2>
              <span className="text-[10px] text-slate-400">{employee.lastNameKana} {employee.firstNameKana}</span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">{employee.employeeNumber}</p>
            <div className="flex flex-wrap gap-1">
              <Badge variant="primary">{employee.department}</Badge>
              <Badge variant="outline">{employee.position}</Badge>
              <Badge variant="default">{employee.employmentType}</Badge>
              <Badge variant={employee.status === '在籍' ? 'success' : 'warning'}>{employee.status}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate(`/employees/${employee.id}/edit`)} variant="primary" size="sm">
              <Edit className="w-3 h-3" />
              編集
            </Button>
            <Button onClick={handleDelete} variant="danger" size="sm">
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Basic info */}
        <Card className="p-4">
          <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <Building className="w-3.5 h-3.5 text-emerald-500" />
            基本情報
          </h3>
          <div className="space-y-1.5 text-[11px]">
            <Row label="生年月日" value={`${formatDate(employee.birthDate)} (${calculateAge(employee.birthDate)}歳)`} />
            <Row label="入社日" value={formatDate(employee.hireDate)} />
            <Row label="住所" value={employee.address} />
            <Row label="世帯主" value={employee.isHeadOfHousehold ? 'はい' : 'いいえ'} />
          </div>
        </Card>

        {/* Salary info */}
        <Card className="p-4">
          <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-emerald-500" />
            給与情報
          </h3>
          <div className="space-y-1.5 text-[11px]">
            <Row label="等級" value={employee.salary.grade || '-'} />
            <Row label="基本給(月)" value={formatYen(employee.salary.baseSalary)} />
            <Row label="役職手当" value={formatYen(employee.salary.positionAllowance)} />
            <Row label="住宅手当" value={formatYen(employee.salary.housingAllowance)} />
            <Row label="家族手当" value={formatYen(employee.salary.familyAllowance)} />
            <Row label="通勤手当" value={formatYen(employee.salary.commutingAllowance)} />
            <Row label="月額支給合計" value={formatYen(monthlyTotal)} highlight />
            <Row label="賞与(年)" value={formatYen(employee.salary.bonus)} />
            <Row label="想定年収" value={formatMan(annual)} highlight />
          </div>
        </Card>

        {/* Family info */}
        <Card className="p-4 lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-500" />
            家族情報 ({employee.family.length}名)
          </h3>
          {employee.family.length === 0 ? (
            <p className="text-[10px] text-slate-400">登録なし</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">続柄</th>
                    <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">氏名</th>
                    <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">生年月日</th>
                    <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500">年齢</th>
                    <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500">扶養</th>
                    <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500">同居</th>
                    <th className="text-right px-2 py-1.5 text-[10px] font-semibold text-slate-500">所得</th>
                  </tr>
                </thead>
                <tbody>
                  {employee.family.map((f) => (
                    <tr key={f.id} className="border-b border-slate-50">
                      <td className="px-2 py-1.5 text-[11px]">
                        <Badge variant="primary" size="sm">{f.relationship}</Badge>
                      </td>
                      <td className="px-2 py-1.5 text-[11px] text-slate-700">{f.lastName} {f.firstName}</td>
                      <td className="px-2 py-1.5 text-[11px] text-slate-500">{formatDate(f.birthDate)}</td>
                      <td className="px-2 py-1.5 text-[11px] text-slate-500 text-center">{calculateAge(f.birthDate)}歳</td>
                      <td className="px-2 py-1.5 text-center">
                        {f.isDependent ? <Badge variant="success" size="sm">対象</Badge> : <span className="text-[10px] text-slate-300">-</span>}
                      </td>
                      <td className="px-2 py-1.5 text-[11px] text-slate-500 text-center">{f.livesWith ? '○' : '-'}</td>
                      <td className="px-2 py-1.5 text-[11px] text-slate-500 text-right">{f.hasIncome ? formatYen(f.annualIncome) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Bank account */}
        <Card className="p-4 lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-800 mb-2">振込先口座</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
            <div>
              <p className="text-[10px] text-slate-400">銀行名</p>
              <p className="text-slate-700 font-medium">{employee.bankAccount.bankName}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">支店名</p>
              <p className="text-slate-700 font-medium">{employee.bankAccount.branchName}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">口座種別 / 番号</p>
              <p className="text-slate-700 font-medium">{employee.bankAccount.accountType} / {employee.bankAccount.accountNumber}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">口座名義</p>
              <p className="text-slate-700 font-medium">{employee.bankAccount.accountHolder}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-[10px] text-slate-400">{label}</span>
      <span className={highlight ? 'font-bold text-emerald-600' : 'text-slate-700'}>{value}</span>
    </div>
  );
}

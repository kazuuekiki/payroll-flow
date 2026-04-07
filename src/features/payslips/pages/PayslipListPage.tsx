import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { Card, Avatar, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';
import { generatePayslip } from '../../../utils/payroll';
import { formatYen, getFullName } from '../../../utils/format';

export function PayslipListPage() {
  const navigate = useNavigate();
  const employees = useEmployeeStore((s) => s.employees);
  const payslips = usePayslipStore((s) => s.payslips);
  const addPayslip = usePayslipStore((s) => s.addPayslip);
  const deletePayslip = usePayslipStore((s) => s.deletePayslip);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [showGenerate, setShowGenerate] = useState(false);

  const handleGenerate = () => {
    const active = employees.filter((e) => e.status === '在籍');
    let count = 0;
    active.forEach((emp) => {
      const exists = payslips.some(
        (p) => p.employeeId === emp.id && p.year === year && p.month === month,
      );
      if (exists) return;
      const data = generatePayslip(emp, year, month);
      addPayslip({
        ...data,
        id: `pay-${Date.now()}-${emp.id}`,
        createdAt: new Date().toISOString(),
      });
      count++;
    });
    alert(`${count}件の給与明細を生成しました`);
    setShowGenerate(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('この給与明細を削除しますか？')) deletePayslip(id);
  };

  const sorted = [...payslips].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    if (a.month !== b.month) return b.month - a.month;
    return b.createdAt.localeCompare(a.createdAt);
  });

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <h1 className="text-sm font-bold">給与明細</h1>
            <span className="text-emerald-100 text-[10px]">{payslips.length}件</span>
          </div>
          <Button onClick={() => setShowGenerate(!showGenerate)} variant="secondary" size="sm" className="!bg-white/20 !text-white hover:!bg-white/30">
            <Plus className="w-3 h-3" />
            一括生成
          </Button>
        </div>
      </div>

      {/* Generate panel */}
      {showGenerate && (
        <Card className="p-4">
          <h3 className="text-xs font-bold text-slate-800 mb-2">給与明細の一括生成</h3>
          <div className="flex items-end gap-2">
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">年</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="form-input w-24"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">月</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="form-input w-20"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{m}月</option>
                ))}
              </select>
            </div>
            <Button variant="primary" size="md" onClick={handleGenerate}>
              生成する
            </Button>
            <Button variant="secondary" size="md" onClick={() => setShowGenerate(false)}>
              キャンセル
            </Button>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">
            ※ 在籍社員全員分の{year}年{month}月の明細を生成します（既存はスキップ）
          </p>
        </Card>
      )}

      {/* Payslip list */}
      {sorted.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="w-12 h-12 text-slate-200 mx-auto mb-2" />
          <p className="text-xs text-slate-400">給与明細がありません</p>
          <p className="text-[10px] text-slate-300 mt-1">「一括生成」ボタンから作成してください</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-3 py-2 text-[10px] font-semibold text-slate-500">対象月</th>
                <th className="text-left px-2 py-2 text-[10px] font-semibold text-slate-500">社員</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500">総支給</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500 hidden md:table-cell">控除合計</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500">差引支給</th>
                <th className="px-2 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => {
                const emp = employees.find((e) => e.id === p.employeeId);
                return (
                  <tr
                    key={p.id}
                    className="border-b border-slate-50 hover:bg-slate-50/80 cursor-pointer transition-colors"
                    onClick={() => navigate(`/payslips/${p.id}`)}
                  >
                    <td className="px-3 py-2 text-xs text-slate-700 font-medium">{p.year}年{p.month}月</td>
                    <td className="px-2 py-2">
                      {emp ? (
                        <div className="flex items-center gap-2">
                          <Avatar lastName={emp.lastName} firstName={emp.firstName} size="sm" />
                          <span className="text-xs text-slate-700">{getFullName(emp)}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">{p.employeeId}</span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right text-xs text-slate-700 font-medium">{formatYen(p.totalEarnings)}</td>
                    <td className="px-2 py-2 text-right text-xs text-red-500 hidden md:table-cell">-{formatYen(p.totalDeductions)}</td>
                    <td className="px-2 py-2 text-right text-xs font-bold text-emerald-600">{formatYen(p.netPay)}</td>
                    <td className="px-2 py-2 text-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

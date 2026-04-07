import { useState, useMemo } from 'react';
import { Gift, Download } from 'lucide-react';
import { Card, Avatar, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { formatYen, getFullName, formatMan } from '../../../utils/format';
import { downloadCSV } from '../../../utils/csv';

type Season = 'summer' | 'winter';

export function BonusPage() {
  const employees = useEmployeeStore((s) => s.employees);
  const [season, setSeason] = useState<Season>('summer');
  const [year, setYear] = useState(new Date().getFullYear());
  const [multiplier, setMultiplier] = useState(2.0); // 月数

  const active = useMemo(() => employees.filter((e) => e.status === '在籍'), [employees]);

  const calculations = useMemo(() => {
    return active.map((emp) => {
      const baseFixed =
        emp.salary.baseSalary +
        emp.salary.positionAllowance;
      const bonus = Math.round(baseFixed * multiplier);
      // 賞与から引かれる社会保険料（簡易: 健康+年金+雇用）
      const health = Math.round(bonus * 0.0499);
      const pension = Math.round(bonus * 0.0915);
      const employment = Math.round(bonus * 0.006);
      const incomeTax = Math.round((bonus - health - pension - employment) * 0.04084); // 簡易源泉
      const totalDeduction = health + pension + employment + incomeTax;
      const net = bonus - totalDeduction;
      return { emp, bonus, health, pension, employment, incomeTax, totalDeduction, net };
    });
  }, [active, multiplier]);

  const total = useMemo(
    () => ({
      gross: calculations.reduce((s, c) => s + c.bonus, 0),
      deduction: calculations.reduce((s, c) => s + c.totalDeduction, 0),
      net: calculations.reduce((s, c) => s + c.net, 0),
    }),
    [calculations],
  );

  const handleExport = () => {
    const seasonLabel = season === 'summer' ? '夏季' : '冬季';
    const rows: (string | number)[][] = [
      ['社員番号', '氏名', '部署', '役職', '基本給', '賞与額', '健康保険', '厚生年金', '雇用保険', '所得税', '控除合計', '差引支給'],
      ...calculations.map((c) => [
        c.emp.employeeNumber,
        getFullName(c.emp),
        c.emp.department,
        c.emp.position,
        c.emp.salary.baseSalary,
        c.bonus,
        c.health,
        c.pension,
        c.employment,
        c.incomeTax,
        c.totalDeduction,
        c.net,
      ]),
    ];
    downloadCSV(`${year}年${seasonLabel}賞与一覧.csv`, rows);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4" />
            <h1 className="text-sm font-bold">賞与計算</h1>
            <span className="text-pink-100 text-[10px]">{active.length}名</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div><span className="text-pink-100">総支給</span> <span className="font-bold">{formatMan(total.gross)}</span></div>
            <div className="w-px h-3 bg-white/20" />
            <div><span className="text-pink-100">差引支給合計</span> <span className="font-bold">{formatMan(total.net)}</span></div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[10px] text-slate-500 mb-0.5">年</label>
            <input type="number" className="form-input w-24" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-[10px] text-slate-500 mb-0.5">季節</label>
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button onClick={() => setSeason('summer')} className={`px-3 py-1 rounded text-xs font-medium ${season === 'summer' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>夏季</button>
              <button onClick={() => setSeason('winter')} className={`px-3 py-1 rounded text-xs font-medium ${season === 'winter' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>冬季</button>
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-slate-500 mb-0.5">支給月数（基本給ベース）</label>
            <input type="number" step="0.1" className="form-input w-20" value={multiplier} onChange={(e) => setMultiplier(Number(e.target.value))} />
          </div>
          <Button variant="primary" size="md" onClick={handleExport}>
            <Download className="w-3 h-3" />
            CSVエクスポート
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left px-3 py-2 text-[10px] font-semibold text-slate-500">社員</th>
              <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500 hidden md:table-cell">基本給</th>
              <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500">賞与</th>
              <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500 hidden lg:table-cell">控除</th>
              <th className="text-right px-3 py-2 text-[10px] font-semibold text-slate-500">差引支給</th>
            </tr>
          </thead>
          <tbody>
            {calculations.map((c) => (
              <tr key={c.emp.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Avatar lastName={c.emp.lastName} firstName={c.emp.firstName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">{getFullName(c.emp)}</p>
                      <p className="text-[10px] text-slate-400">{c.emp.department}</p>
                    </div>
                  </div>
                </td>
                <td className="px-2 py-2 text-right text-xs text-slate-500 hidden md:table-cell">{formatYen(c.emp.salary.baseSalary)}</td>
                <td className="px-2 py-2 text-right text-xs text-slate-700 font-medium">{formatYen(c.bonus)}</td>
                <td className="px-2 py-2 text-right text-xs text-red-500 hidden lg:table-cell">-{formatYen(c.totalDeduction)}</td>
                <td className="px-3 py-2 text-right text-xs font-bold text-rose-600">{formatYen(c.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

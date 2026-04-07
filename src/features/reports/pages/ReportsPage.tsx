import { useMemo, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { Card, Button, Avatar } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';
import { formatYen, formatMan, getFullName } from '../../../utils/format';
import { downloadCSV } from '../../../utils/csv';

export function ReportsPage() {
  const employees = useEmployeeStore((s) => s.employees);
  const payslips = usePayslipStore((s) => s.payslips);
  const [year, setYear] = useState(new Date().getFullYear());

  // 月次サマリー
  const monthlyStats = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const ps = payslips.filter((p) => p.year === year && p.month === month);
      const totalEarnings = ps.reduce((s, p) => s + p.totalEarnings, 0);
      const totalDeductions = ps.reduce((s, p) => s + p.totalDeductions, 0);
      const totalNet = ps.reduce((s, p) => s + p.netPay, 0);
      return { month, count: ps.length, totalEarnings, totalDeductions, totalNet };
    });
  }, [payslips, year]);

  const yearTotal = useMemo(() => {
    const allYear = payslips.filter((p) => p.year === year);
    return {
      gross: allYear.reduce((s, p) => s + p.totalEarnings, 0),
      deduction: allYear.reduce((s, p) => s + p.totalDeductions, 0),
      net: allYear.reduce((s, p) => s + p.netPay, 0),
      count: allYear.length,
    };
  }, [payslips, year]);

  // 社員別年間サマリー
  const employeeYearly = useMemo(() => {
    return employees
      .map((emp) => {
        const ps = payslips.filter((p) => p.employeeId === emp.id && p.year === year);
        if (ps.length === 0) return null;
        const gross = ps.reduce((s, p) => s + p.totalEarnings, 0);
        const tax = ps.reduce((s, p) => s + p.incomeTax, 0);
        const social = ps.reduce(
          (s, p) =>
            s + p.healthInsurance + p.pensionInsurance + p.employmentInsurance + p.longTermCareInsurance,
          0,
        );
        const net = ps.reduce((s, p) => s + p.netPay, 0);
        return { emp, gross, tax, social, net, months: ps.length };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.gross - a.gross);
  }, [employees, payslips, year]);

  const maxMonth = Math.max(...monthlyStats.map((m) => m.totalEarnings), 1);

  const handleExportYearly = () => {
    const rows: (string | number)[][] = [
      ['社員番号', '氏名', '部署', '支給月数', '年間総支給', '年間社会保険料', '年間源泉所得税', '年間差引支給'],
      ...employeeYearly.map((y) => [
        y.emp.employeeNumber,
        getFullName(y.emp),
        y.emp.department,
        y.months,
        y.gross,
        y.social,
        y.tax,
        y.net,
      ]),
    ];
    downloadCSV(`${year}年_年間給与サマリー.csv`, rows);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <h1 className="text-sm font-bold">給与レポート</h1>
            <input
              type="number"
              className="bg-white/15 text-white text-xs rounded px-2 py-0.5 w-20 ml-2 border border-white/20"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div><span className="text-purple-100">年間総支給</span> <span className="font-bold">{formatMan(yearTotal.gross)}</span></div>
            <div className="w-px h-3 bg-white/20" />
            <div><span className="text-purple-100">年間差引支給</span> <span className="font-bold">{formatMan(yearTotal.net)}</span></div>
          </div>
        </div>
      </div>

      {/* Monthly chart */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-3">月別総支給推移</h3>
        <div className="space-y-1.5">
          {monthlyStats.map((m) => (
            <div key={m.month} className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500 w-8">{m.month}月</span>
              <div className="flex-1 h-5 bg-slate-100 rounded overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded flex items-center justify-end pr-1.5 transition-all duration-700"
                  style={{ width: `${(m.totalEarnings / maxMonth) * 100}%` }}
                >
                  {m.totalEarnings > 0 && <span className="text-[9px] font-bold text-white">{formatMan(m.totalEarnings)}</span>}
                </div>
              </div>
              <span className="text-[10px] text-slate-400 w-12 text-right">{m.count}名</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Employee yearly summary */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800">社員別年間サマリー（源泉徴収票相当）</h3>
          <Button variant="primary" size="sm" onClick={handleExportYearly} disabled={employeeYearly.length === 0}>
            <Download className="w-3 h-3" />
            CSV出力
          </Button>
        </div>
        {employeeYearly.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-xs text-slate-400">{year}年の給与明細がありません</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-3 py-2 text-[10px] font-semibold text-slate-500">社員</th>
                <th className="text-center px-2 py-2 text-[10px] font-semibold text-slate-500">月数</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500">年間総支給</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500 hidden md:table-cell">社会保険料</th>
                <th className="text-right px-2 py-2 text-[10px] font-semibold text-slate-500 hidden md:table-cell">源泉所得税</th>
                <th className="text-right px-3 py-2 text-[10px] font-semibold text-slate-500">差引支給</th>
              </tr>
            </thead>
            <tbody>
              {employeeYearly.map((y) => (
                <tr key={y.emp.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Avatar lastName={y.emp.lastName} firstName={y.emp.firstName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-800 truncate">{getFullName(y.emp)}</p>
                        <p className="text-[10px] text-slate-400">{y.emp.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2 text-center text-[11px] text-slate-500">{y.months}ヶ月</td>
                  <td className="px-2 py-2 text-right text-xs text-slate-700 font-medium">{formatYen(y.gross)}</td>
                  <td className="px-2 py-2 text-right text-xs text-slate-500 hidden md:table-cell">{formatYen(y.social)}</td>
                  <td className="px-2 py-2 text-right text-xs text-slate-500 hidden md:table-cell">{formatYen(y.tax)}</td>
                  <td className="px-3 py-2 text-right text-xs font-bold text-violet-600">{formatYen(y.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

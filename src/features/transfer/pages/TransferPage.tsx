import { useState, useMemo } from 'react';
import { Banknote, Download, Search } from 'lucide-react';
import { Card, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';
import { formatYen, getFullName } from '../../../utils/format';
import { downloadCSV } from '../../../utils/csv';

export function TransferPage() {
  const employees = useEmployeeStore((s) => s.employees);
  const payslips = usePayslipStore((s) => s.payslips);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [keyword, setKeyword] = useState('');

  const monthly = useMemo(
    () => payslips.filter((p) => p.year === year && p.month === month),
    [payslips, year, month],
  );

  const data = useMemo(() => {
    return monthly
      .map((p) => {
        const emp = employees.find((e) => e.id === p.employeeId);
        if (!emp) return null;
        return {
          payslip: p,
          emp,
        };
      })
      .filter((x): x is { payslip: typeof monthly[0]; emp: NonNullable<typeof x>['emp'] } => x !== null)
      .filter(({ emp }) => {
        if (!keyword) return true;
        return getFullName(emp).includes(keyword) || emp.employeeNumber.includes(keyword);
      });
  }, [monthly, employees, keyword]);

  const total = data.reduce((s, d) => s + d.payslip.netPay, 0);

  const handleExport = () => {
    const rows: (string | number)[][] = [
      ['社員番号', '氏名', '銀行名', '支店名', '預金種目', '口座番号', '口座名義', '振込金額'],
      ...data.map(({ emp, payslip }) => [
        emp.employeeNumber,
        getFullName(emp),
        emp.bankAccount.bankName,
        emp.bankAccount.branchName,
        emp.bankAccount.accountType,
        emp.bankAccount.accountNumber,
        emp.bankAccount.accountHolder,
        payslip.netPay,
      ]),
      ['', '', '', '', '', '', '合計', total],
    ];
    downloadCSV(`${year}年${month}月_振込データ.csv`, rows);
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4" />
            <h1 className="text-sm font-bold">振込データ</h1>
            <span className="text-blue-100 text-[10px]">{data.length}件</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-blue-100">振込総額</span>
            <span className="font-bold text-base">{formatYen(total)}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-3">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="block text-[10px] text-slate-500 mb-0.5">年</label>
            <input type="number" className="form-input w-24" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-[10px] text-slate-500 mb-0.5">月</label>
            <select className="form-input w-20" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{m}月</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] text-slate-500 mb-0.5">検索</label>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
              <input className="form-input pl-7" placeholder="社員名・社員番号" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </div>
          </div>
          <Button variant="primary" size="md" onClick={handleExport} disabled={data.length === 0}>
            <Download className="w-3 h-3" />
            CSV出力
          </Button>
        </div>
      </Card>

      {/* Table */}
      {data.length === 0 ? (
        <Card className="p-8 text-center">
          <Banknote className="w-12 h-12 text-slate-200 mx-auto mb-2" />
          <p className="text-xs text-slate-400">{year}年{month}月の振込データがありません</p>
          <p className="text-[10px] text-slate-300 mt-1">給与明細を先に生成してください</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">No</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">社員番号</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500">氏名</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500 hidden md:table-cell">銀行</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500 hidden md:table-cell">支店</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500 hidden lg:table-cell">種別</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-semibold text-slate-500 hidden lg:table-cell">口座番号</th>
                <th className="text-right px-3 py-1.5 text-[10px] font-semibold text-slate-500">振込金額</th>
              </tr>
            </thead>
            <tbody>
              {data.map(({ emp, payslip }, idx) => (
                <tr key={payslip.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                  <td className="px-2 py-1.5 text-[10px] text-slate-400">{idx + 1}</td>
                  <td className="px-2 py-1.5 text-[10px] text-slate-500">{emp.employeeNumber}</td>
                  <td className="px-2 py-1.5 text-xs text-slate-700">{getFullName(emp)}</td>
                  <td className="px-2 py-1.5 text-[11px] text-slate-600 hidden md:table-cell">{emp.bankAccount.bankName}</td>
                  <td className="px-2 py-1.5 text-[11px] text-slate-600 hidden md:table-cell">{emp.bankAccount.branchName}</td>
                  <td className="px-2 py-1.5 text-[11px] text-slate-500 hidden lg:table-cell">{emp.bankAccount.accountType}</td>
                  <td className="px-2 py-1.5 text-[11px] text-slate-500 hidden lg:table-cell">{emp.bankAccount.accountNumber}</td>
                  <td className="px-3 py-1.5 text-right text-xs font-bold text-blue-600">{formatYen(payslip.netPay)}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-bold border-t-2 border-slate-300">
                <td colSpan={7} className="px-3 py-2 text-right text-xs text-slate-700">振込総額</td>
                <td className="px-3 py-2 text-right text-sm text-blue-600">{formatYen(total)}</td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

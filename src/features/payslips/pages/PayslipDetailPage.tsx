import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { Card, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';
import { formatYen, getFullName } from '../../../utils/format';

export function PayslipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const payslip = usePayslipStore((s) => s.payslips.find((p) => p.id === id));
  const employee = useEmployeeStore((s) => payslip ? s.employees.find((e) => e.id === payslip.employeeId) : undefined);

  if (!payslip || !employee) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-xs text-slate-400">給与明細が見つかりません</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-w-3xl mx-auto">
      <div className="flex items-center justify-between print:hidden">
        <button onClick={() => navigate('/payslips')} className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-800">
          <ArrowLeft className="w-3 h-3" />
          一覧に戻る
        </button>
        <Button variant="primary" size="sm" onClick={() => window.print()}>
          <Printer className="w-3 h-3" />
          印刷
        </Button>
      </div>

      {/* Payslip */}
      <Card className="p-6">
        {/* Title */}
        <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
          <h1 className="text-base font-bold text-slate-800">給与支給明細書</h1>
          <p className="text-xs text-slate-500 mt-1">
            {payslip.year}年{payslip.month}月分（支給日: {payslip.paymentDate}）
          </p>
        </div>

        {/* Employee */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
          <div>
            <p className="text-[10px] text-slate-400">社員番号</p>
            <p className="font-medium text-slate-700">{employee.employeeNumber}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">氏名</p>
            <p className="font-medium text-slate-700">{getFullName(employee)} 様</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">所属</p>
            <p className="font-medium text-slate-700">{employee.department}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">役職</p>
            <p className="font-medium text-slate-700">{employee.position}</p>
          </div>
        </div>

        {/* Earnings & Deductions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Earnings */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 bg-emerald-50 px-2 py-1 mb-2 border-l-4 border-emerald-500">支給</h3>
            <table className="w-full text-xs">
              <tbody>
                <Row label="基本給" value={payslip.baseSalary} />
                <Row label="役職手当" value={payslip.positionAllowance} />
                <Row label="住宅手当" value={payslip.housingAllowance} />
                <Row label="家族手当" value={payslip.familyAllowance} />
                <Row label="残業手当" value={payslip.overtimeAllowance} />
                <Row label="その他手当" value={payslip.otherAllowance} />
                <Row label="通勤手当" value={payslip.commutingAllowance} note="非課税" />
                <tr className="border-t-2 border-slate-300 font-bold">
                  <td className="py-1.5">総支給額</td>
                  <td className="py-1.5 text-right text-emerald-600">{formatYen(payslip.totalEarnings)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="text-xs font-bold text-slate-800 bg-red-50 px-2 py-1 mb-2 border-l-4 border-red-500">控除</h3>
            <table className="w-full text-xs">
              <tbody>
                <Row label="健康保険料" value={payslip.healthInsurance} />
                {payslip.longTermCareInsurance > 0 && <Row label="介護保険料" value={payslip.longTermCareInsurance} />}
                <Row label="厚生年金保険料" value={payslip.pensionInsurance} />
                <Row label="雇用保険料" value={payslip.employmentInsurance} />
                <Row label="所得税" value={payslip.incomeTax} />
                <Row label="住民税" value={payslip.residentTax} />
                {payslip.otherDeductions > 0 && <Row label="その他控除" value={payslip.otherDeductions} />}
                <tr className="border-t-2 border-slate-300 font-bold">
                  <td className="py-1.5">控除合計</td>
                  <td className="py-1.5 text-right text-red-600">{formatYen(payslip.totalDeductions)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Net pay */}
        <div className="mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg p-3 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">差引支給額</span>
            <span className="text-xl font-bold">{formatYen(payslip.netPay)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400">
          <p>振込先: {employee.bankAccount.bankName} {employee.bankAccount.branchName} {employee.bankAccount.accountType} {employee.bankAccount.accountNumber}</p>
        </div>
      </Card>
    </div>
  );
}

function Row({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <tr>
      <td className="py-1 text-slate-600">
        {label}
        {note && <span className="text-[9px] text-slate-400 ml-1">({note})</span>}
      </td>
      <td className="py-1 text-right text-slate-700">{formatYen(value)}</td>
    </tr>
  );
}

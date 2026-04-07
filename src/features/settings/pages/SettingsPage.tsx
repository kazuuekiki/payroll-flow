import { Settings, RotateCcw, Trash2 } from 'lucide-react';
import { Card, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import { usePayslipStore } from '../../../stores/payslipStore';

export function SettingsPage() {
  const resetEmployees = useEmployeeStore((s) => s.resetToDummy);
  const employees = useEmployeeStore((s) => s.employees);
  const payslips = usePayslipStore((s) => s.payslips);

  const handleResetEmployees = () => {
    if (confirm('社員データをサンプルデータ(150名)にリセットしますか？\n（すべての変更が失われます）')) {
      // LocalStorageの古いデータを完全削除してから再読込
      localStorage.removeItem('payroll-employees');
      resetEmployees();
      alert('リセットしました。ページを再読込します。');
      window.location.reload();
    }
  };

  const handleClearAll = () => {
    if (confirm('すべてのデータ(社員・給与明細)を削除しますか？\nこの操作は取り消せません。')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const handleClearPayslips = () => {
    if (confirm('すべての給与明細を削除しますか？')) {
      localStorage.removeItem('payroll-payslips');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-3 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center gap-2">
          <Settings className="w-4 h-4" />
          <h1 className="text-sm font-bold">設定</h1>
        </div>
      </div>

      {/* Stats */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-2">データ統計</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-[10px] text-slate-400">登録社員数</p>
            <p className="text-lg font-bold text-slate-800">{employees.length}名</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">給与明細数</p>
            <p className="text-lg font-bold text-slate-800">{payslips.length}件</p>
          </div>
        </div>
      </Card>

      {/* Data management */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-3">データ管理</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border border-slate-200 rounded-lg">
            <div>
              <p className="text-xs font-medium text-slate-700">社員データのリセット</p>
              <p className="text-[10px] text-slate-400">サンプルデータに戻します</p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleResetEmployees}>
              <RotateCcw className="w-3 h-3" />
              リセット
            </Button>
          </div>
          <div className="flex items-center justify-between p-2 border border-slate-200 rounded-lg">
            <div>
              <p className="text-xs font-medium text-slate-700">給与明細の全削除</p>
              <p className="text-[10px] text-slate-400">すべての明細を削除します</p>
            </div>
            <Button variant="danger" size="sm" onClick={handleClearPayslips}>
              <Trash2 className="w-3 h-3" />
              削除
            </Button>
          </div>
          <div className="flex items-center justify-between p-2 border border-red-200 bg-red-50/50 rounded-lg">
            <div>
              <p className="text-xs font-medium text-slate-700">全データ削除</p>
              <p className="text-[10px] text-slate-400">社員・明細すべてを削除（取消不可）</p>
            </div>
            <Button variant="danger" size="sm" onClick={handleClearAll}>
              <Trash2 className="w-3 h-3" />
              全削除
            </Button>
          </div>
        </div>
      </Card>

      {/* About */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-2">PayrollFlow について</h3>
        <div className="space-y-1 text-[11px] text-slate-600">
          <p>給与計算と給与明細管理のためのシステムです。</p>
          <p>社会保険料・所得税は2024年度の標準的な計算式に基づいた簡易計算です。</p>
          <p className="text-[10px] text-slate-400 mt-2">v1.0.0</p>
        </div>
      </Card>
    </div>
  );
}

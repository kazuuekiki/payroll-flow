import { Menu, Wallet } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/': 'ダッシュボード',
  '/employees': '社員一覧',
  '/employees/new': '新規社員登録',
  '/salary': '給与管理',
  '/payslips': '給与明細',
  '/bonus': '賞与計算',
  '/transfer': '振込データ',
  '/reports': '給与レポート',
  '/settings': '設定',
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || '給与明細';

  return (
    <header className="h-12 backdrop-blur-md border-b border-slate-200/60 bg-white/80 flex items-center justify-between px-3 md:px-5 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <button
          onClick={onMenuClick}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors md:hidden"
        >
          <Menu className="w-4 h-4" />
        </button>
        <h2 className="text-sm md:text-base font-bold text-slate-800">{title}</h2>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shadow-sm">
          <Wallet className="w-3.5 h-3.5 text-white" />
        </div>
        <p className="text-xs font-medium text-slate-700">経理担当</p>
      </div>
    </header>
  );
}

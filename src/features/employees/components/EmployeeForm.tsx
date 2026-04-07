import { useState } from 'react';
import { Save, X, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../../components/ui';
import { useEmployeeStore } from '../../../stores/employeeStore';
import type { Employee, FamilyMember } from '../../../types';

interface Props {
  employee?: Employee;
  onDone: () => void;
}

const RELATIONSHIPS: FamilyMember['relationship'][] = ['配偶者', '子', '父', '母', '兄弟姉妹', 'その他'];

export function EmployeeForm({ employee, onDone }: Props) {
  const addEmployee = useEmployeeStore((s) => s.addEmployee);
  const updateEmployee = useEmployeeStore((s) => s.updateEmployee);

  const [form, setForm] = useState<Employee>(
    employee ?? {
      id: `emp-${Date.now()}`,
      employeeNumber: '',
      lastName: '',
      firstName: '',
      lastNameKana: '',
      firstNameKana: '',
      birthDate: '',
      hireDate: '',
      department: '',
      position: '',
      employmentType: '正社員',
      salary: {
        baseSalary: 0,
        positionAllowance: 0,
        commutingAllowance: 0,
        housingAllowance: 0,
        familyAllowance: 0,
        overtimeAllowance: 0,
        otherAllowance: 0,
        bonus: 0,
        grade: '',
        lastRaiseDate: '',
      },
      family: [],
      bankAccount: {
        bankName: '',
        branchName: '',
        accountType: '普通',
        accountNumber: '',
        accountHolder: '',
      },
      address: '',
      prefecture: '東京都',
      isHeadOfHousehold: true,
      status: '在籍',
    },
  );

  const update = <K extends keyof Employee>(key: K, value: Employee[K]) => {
    setForm({ ...form, [key]: value });
  };

  const updateSalary = (key: keyof Employee['salary'], value: number | string) => {
    setForm({ ...form, salary: { ...form.salary, [key]: value } });
  };

  const updateBank = (key: keyof Employee['bankAccount'], value: string) => {
    setForm({ ...form, bankAccount: { ...form.bankAccount, [key]: value } });
  };

  const addFamily = () => {
    const newMember: FamilyMember = {
      id: `f-${Date.now()}`,
      relationship: '配偶者',
      lastName: form.lastName,
      firstName: '',
      birthDate: '',
      isDependent: true,
      hasIncome: false,
      annualIncome: 0,
      livesWith: true,
      isDisabled: false,
      note: '',
    };
    setForm({ ...form, family: [...form.family, newMember] });
  };

  const updateFamily = (idx: number, patch: Partial<FamilyMember>) => {
    const next = [...form.family];
    next[idx] = { ...next[idx], ...patch };
    setForm({ ...form, family: next });
  };

  const removeFamily = (idx: number) => {
    setForm({ ...form, family: form.family.filter((_, i) => i !== idx) });
  };

  const handleSave = () => {
    if (!form.lastName || !form.firstName) {
      alert('氏名は必須です');
      return;
    }
    if (employee) updateEmployee(form.id, form);
    else addEmployee(form);
    onDone();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={onDone} className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-800">
          <ArrowLeft className="w-3 h-3" />
          戻る
        </button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onDone}>
            <X className="w-3 h-3" />
            キャンセル
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            <Save className="w-3 h-3" />
            保存
          </Button>
        </div>
      </div>

      {/* Basic */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-3">基本情報</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Field label="社員番号"><input className="form-input" value={form.employeeNumber} onChange={(e) => update('employeeNumber', e.target.value)} /></Field>
          <Field label="姓"><input className="form-input" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} /></Field>
          <Field label="名"><input className="form-input" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} /></Field>
          <Field label="ステータス">
            <select className="form-input" value={form.status} onChange={(e) => update('status', e.target.value as Employee['status'])}>
              <option>在籍</option><option>休職</option><option>退職</option>
            </select>
          </Field>
          <Field label="セイ"><input className="form-input" value={form.lastNameKana} onChange={(e) => update('lastNameKana', e.target.value)} /></Field>
          <Field label="メイ"><input className="form-input" value={form.firstNameKana} onChange={(e) => update('firstNameKana', e.target.value)} /></Field>
          <Field label="生年月日"><input type="date" className="form-input" value={form.birthDate} onChange={(e) => update('birthDate', e.target.value)} /></Field>
          <Field label="入社日"><input type="date" className="form-input" value={form.hireDate} onChange={(e) => update('hireDate', e.target.value)} /></Field>
          <Field label="部署"><input className="form-input" value={form.department} onChange={(e) => update('department', e.target.value)} /></Field>
          <Field label="役職"><input className="form-input" value={form.position} onChange={(e) => update('position', e.target.value)} /></Field>
          <Field label="雇用形態">
            <select className="form-input" value={form.employmentType} onChange={(e) => update('employmentType', e.target.value as Employee['employmentType'])}>
              <option>正社員</option><option>契約社員</option><option>業務委託</option><option>派遣</option><option>アルバイト</option>
            </select>
          </Field>
          <Field label="世帯主">
            <select className="form-input" value={form.isHeadOfHousehold ? 'yes' : 'no'} onChange={(e) => update('isHeadOfHousehold', e.target.value === 'yes')}>
              <option value="yes">はい</option><option value="no">いいえ</option>
            </select>
          </Field>
          <div className="col-span-2 md:col-span-4">
            <Field label="住所"><input className="form-input" value={form.address} onChange={(e) => update('address', e.target.value)} /></Field>
          </div>
        </div>
      </Card>

      {/* Salary */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-3">給与情報</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Field label="等級"><input className="form-input" value={form.salary.grade} onChange={(e) => updateSalary('grade', e.target.value)} /></Field>
          <Field label="基本給(月)"><input type="number" className="form-input" value={form.salary.baseSalary} onChange={(e) => updateSalary('baseSalary', Number(e.target.value))} /></Field>
          <Field label="役職手当"><input type="number" className="form-input" value={form.salary.positionAllowance} onChange={(e) => updateSalary('positionAllowance', Number(e.target.value))} /></Field>
          <Field label="住宅手当"><input type="number" className="form-input" value={form.salary.housingAllowance} onChange={(e) => updateSalary('housingAllowance', Number(e.target.value))} /></Field>
          <Field label="家族手当"><input type="number" className="form-input" value={form.salary.familyAllowance} onChange={(e) => updateSalary('familyAllowance', Number(e.target.value))} /></Field>
          <Field label="通勤手当(月)"><input type="number" className="form-input" value={form.salary.commutingAllowance} onChange={(e) => updateSalary('commutingAllowance', Number(e.target.value))} /></Field>
          <Field label="その他手当"><input type="number" className="form-input" value={form.salary.otherAllowance} onChange={(e) => updateSalary('otherAllowance', Number(e.target.value))} /></Field>
          <Field label="賞与(年間)"><input type="number" className="form-input" value={form.salary.bonus} onChange={(e) => updateSalary('bonus', Number(e.target.value))} /></Field>
        </div>
      </Card>

      {/* Bank */}
      <Card className="p-4">
        <h3 className="text-xs font-bold text-slate-800 mb-3">振込先口座</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Field label="銀行名"><input className="form-input" value={form.bankAccount.bankName} onChange={(e) => updateBank('bankName', e.target.value)} /></Field>
          <Field label="支店名"><input className="form-input" value={form.bankAccount.branchName} onChange={(e) => updateBank('branchName', e.target.value)} /></Field>
          <Field label="口座種別">
            <select className="form-input" value={form.bankAccount.accountType} onChange={(e) => updateBank('accountType', e.target.value)}>
              <option>普通</option><option>当座</option>
            </select>
          </Field>
          <Field label="口座番号"><input className="form-input" value={form.bankAccount.accountNumber} onChange={(e) => updateBank('accountNumber', e.target.value)} /></Field>
          <Field label="口座名義"><input className="form-input" value={form.bankAccount.accountHolder} onChange={(e) => updateBank('accountHolder', e.target.value)} /></Field>
        </div>
      </Card>

      {/* Family */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800">家族情報</h3>
          <Button variant="primary" size="sm" onClick={addFamily}>
            <Plus className="w-3 h-3" />
            家族を追加
          </Button>
        </div>
        {form.family.length === 0 && <p className="text-[10px] text-slate-400 text-center py-3">家族情報なし</p>}
        <div className="space-y-2">
          {form.family.map((f, idx) => (
            <div key={f.id} className="border border-slate-200 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <select className="form-input !w-24" value={f.relationship} onChange={(e) => updateFamily(idx, { relationship: e.target.value as FamilyMember['relationship'] })}>
                  {RELATIONSHIPS.map((r) => <option key={r}>{r}</option>)}
                </select>
                <button onClick={() => removeFamily(idx)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <Field label="姓"><input className="form-input" value={f.lastName} onChange={(e) => updateFamily(idx, { lastName: e.target.value })} /></Field>
                <Field label="名"><input className="form-input" value={f.firstName} onChange={(e) => updateFamily(idx, { firstName: e.target.value })} /></Field>
                <Field label="生年月日"><input type="date" className="form-input" value={f.birthDate} onChange={(e) => updateFamily(idx, { birthDate: e.target.value })} /></Field>
                <Field label="年間所得"><input type="number" className="form-input" value={f.annualIncome} onChange={(e) => updateFamily(idx, { annualIncome: Number(e.target.value), hasIncome: Number(e.target.value) > 0 })} /></Field>
              </div>
              <div className="flex gap-3 mt-2 text-[11px]">
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={f.isDependent} onChange={(e) => updateFamily(idx, { isDependent: e.target.checked })} className="w-3 h-3" />
                  扶養対象
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={f.livesWith} onChange={(e) => updateFamily(idx, { livesWith: e.target.checked })} className="w-3 h-3" />
                  同居
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={f.isDisabled} onChange={(e) => updateFamily(idx, { isDisabled: e.target.checked })} className="w-3 h-3" />
                  障害者
                </label>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] text-slate-500 mb-0.5">{label}</label>
      {children}
    </div>
  );
}

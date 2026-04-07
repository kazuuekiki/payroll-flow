import type { Employee, FamilyMember, Payslip } from '../types';
import { calculateAge } from './format';

/** ────────────────────────────────────────────────────────────
 *  社会保険料計算（簡易版・2024年度・東京都協会けんぽ標準ベース）
 *  実際の運用では標準報酬月額表を使うべき
 *  ──────────────────────────────────────────────────────── */

/** 標準報酬月額の決定（簡易：基本給＋固定手当をベースに50等級制） */
function getStandardMonthlyRemuneration(monthlyTotal: number): number {
  // 簡易表（実際の標準報酬月額表を簡略化）
  const grades = [
    58000, 68000, 78000, 88000, 98000, 104000, 110000, 118000, 126000, 134000,
    142000, 150000, 160000, 170000, 180000, 190000, 200000, 220000, 240000, 260000,
    280000, 300000, 320000, 340000, 360000, 380000, 410000, 440000, 470000, 500000,
    530000, 560000, 590000, 620000, 650000, 680000, 710000, 750000, 790000, 830000,
    880000, 930000, 980000, 1030000, 1090000, 1150000, 1210000, 1270000, 1330000, 1390000,
  ];
  for (const g of grades) {
    if (monthlyTotal <= g) return g;
  }
  return grades[grades.length - 1];
}

/** 健康保険料（労働者負担分・協会けんぽ東京都・2024年度: 9.98%の半分） */
export function calculateHealthInsurance(
  monthlyTotal: number,
  age: number,
): number {
  const standard = getStandardMonthlyRemuneration(monthlyTotal);
  const rate = age >= 40 ? 0.0998 + 0.016 : 0.0998; // 介護保険料率: 1.6%
  return Math.round((standard * rate) / 2);
}

/** 介護保険料（健康保険に含めず分けて表示用） */
export function calculateLongTermCareInsurance(
  monthlyTotal: number,
  age: number,
): number {
  if (age < 40) return 0;
  const standard = getStandardMonthlyRemuneration(monthlyTotal);
  return Math.round((standard * 0.016) / 2);
}

/** 健康保険料（介護分を除く） */
export function calculateHealthInsuranceOnly(monthlyTotal: number): number {
  const standard = getStandardMonthlyRemuneration(monthlyTotal);
  return Math.round((standard * 0.0998) / 2);
}

/** 厚生年金保険料（労働者負担分: 18.3%の半分） */
export function calculatePensionInsurance(monthlyTotal: number): number {
  const standard = getStandardMonthlyRemuneration(monthlyTotal);
  return Math.round((standard * 0.183) / 2);
}

/** 雇用保険料（労働者負担分: 一般事業 0.6%） */
export function calculateEmploymentInsurance(grossPay: number): number {
  return Math.round(grossPay * 0.006);
}

/** ────────────────────────────────────────────────────────────
 *  所得税（源泉徴収・月額表簡易版）
 *  実際は国税庁の月額表を使うが、ここでは課税所得から累進で算出
 *  ──────────────────────────────────────────────────────── */

/** 扶養家族数を取得（控除対象配偶者＋扶養親族） */
export function countDependents(family: FamilyMember[]): number {
  return family.filter(
    (f) =>
      f.isDependent &&
      (!f.hasIncome || f.annualIncome <= 1030000), // 103万の壁
  ).length;
}

/** 源泉徴収税額（簡易計算）
 *  正確には国税庁「給与所得の源泉徴収税額表」を参照すべき
 *  ここでは課税対象支給額から社会保険料を引いた額をベースに簡易計算
 */
export function calculateIncomeTax(
  taxableEarnings: number,
  socialInsuranceTotal: number,
  dependents: number,
): number {
  const taxableIncome = taxableEarnings - socialInsuranceTotal;
  // 扶養控除（簡易：1人あたり月額相当）
  const dependentDeduction = dependents * 31667;
  const adjusted = Math.max(0, taxableIncome - dependentDeduction);

  // 簡易月額表（甲欄）相当
  if (adjusted <= 88000) return 0;
  if (adjusted <= 165000) return Math.round(adjusted * 0.0306);
  if (adjusted <= 275000) return Math.round(adjusted * 0.0610);
  if (adjusted <= 385000) return Math.round(adjusted * 0.0816);
  if (adjusted <= 550000) return Math.round(adjusted * 0.1122);
  if (adjusted <= 770000) return Math.round(adjusted * 0.1428);
  return Math.round(adjusted * 0.1734);
}

/** 住民税（簡易：年収の10%を12分割） */
export function calculateResidentTax(annualSalary: number): number {
  return Math.round((annualSalary * 0.06) / 12);
}

/** ────────────────────────────────────────────────────────────
 *  給与明細の生成
 *  ──────────────────────────────────────────────────────── */
export function generatePayslip(
  emp: Employee,
  year: number,
  month: number,
  overtimeAmount = 0,
): Omit<Payslip, 'id' | 'createdAt'> {
  const s = emp.salary;
  const age = calculateAge(emp.birthDate);

  // 支給
  const baseSalary = s.baseSalary;
  const positionAllowance = s.positionAllowance;
  const housingAllowance = s.housingAllowance;
  const familyAllowance = s.familyAllowance;
  const commutingAllowance = s.commutingAllowance;
  const overtimeAllowance = overtimeAmount || s.overtimeAllowance;
  const otherAllowance = s.otherAllowance;

  const totalEarnings =
    baseSalary +
    positionAllowance +
    housingAllowance +
    familyAllowance +
    commutingAllowance +
    overtimeAllowance +
    otherAllowance;

  // 課税対象（通勤手当は非課税: 月額15万円までは非課税扱い）
  const taxableEarnings = totalEarnings - Math.min(commutingAllowance, 150000);

  // 標準報酬月額計算用（残業・賞与含めない固定的賃金）
  const fixedMonthly =
    baseSalary + positionAllowance + housingAllowance + familyAllowance;

  // 控除
  const healthInsurance = calculateHealthInsuranceOnly(fixedMonthly);
  const longTermCareInsurance = calculateLongTermCareInsurance(fixedMonthly, age);
  const pensionInsurance = calculatePensionInsurance(fixedMonthly);
  const employmentInsurance = calculateEmploymentInsurance(taxableEarnings);
  const socialInsuranceTotal =
    healthInsurance + longTermCareInsurance + pensionInsurance + employmentInsurance;

  const dependents = countDependents(emp.family);
  const incomeTax = calculateIncomeTax(taxableEarnings, socialInsuranceTotal, dependents);

  const annualEstimated = totalEarnings * 12 + s.bonus;
  const residentTax = calculateResidentTax(annualEstimated);

  const totalDeductions = socialInsuranceTotal + incomeTax + residentTax;
  const netPay = totalEarnings - totalDeductions;

  return {
    employeeId: emp.id,
    year,
    month,
    baseSalary,
    positionAllowance,
    commutingAllowance,
    housingAllowance,
    familyAllowance,
    overtimeAllowance,
    otherAllowance,
    totalEarnings,
    taxableEarnings,
    healthInsurance,
    pensionInsurance,
    employmentInsurance,
    longTermCareInsurance,
    incomeTax,
    residentTax,
    otherDeductions: 0,
    totalDeductions,
    netPay,
    paymentDate: `${year}-${String(month).padStart(2, '0')}-25`,
    notes: '',
  };
}

/** 年収計算 */
export function calculateAnnualSalary(s: Employee['salary']): number {
  const monthlyTotal =
    s.baseSalary + s.positionAllowance + s.housingAllowance + s.familyAllowance;
  return monthlyTotal * 12 + s.bonus;
}

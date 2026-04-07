// 社員
export interface Employee {
  id: string;
  employeeNumber: string;
  lastName: string;
  firstName: string;
  lastNameKana: string;
  firstNameKana: string;
  birthDate: string;
  hireDate: string;
  department: string;
  position: string;
  employmentType: '正社員' | '契約社員' | '業務委託' | '派遣' | 'アルバイト';
  // 給与
  salary: SalaryInfo;
  // 家族
  family: FamilyMember[];
  // 銀行口座
  bankAccount: BankAccount;
  // 居住地
  address: string;
  prefecture: string;
  // 扶養
  isHeadOfHousehold: boolean;
  status: '在籍' | '退職' | '休職';
}

export interface SalaryInfo {
  baseSalary: number;        // 基本給（月額）
  positionAllowance: number; // 役職手当
  commutingAllowance: number; // 通勤手当（月額・非課税）
  housingAllowance: number;  // 住宅手当
  familyAllowance: number;   // 家族手当
  overtimeAllowance: number; // 残業手当
  otherAllowance: number;    // その他手当
  bonus: number;             // 賞与（年間想定）
  grade: string;             // 等級
  lastRaiseDate: string;     // 最終昇給日
}

export interface FamilyMember {
  id: string;
  relationship: '配偶者' | '子' | '父' | '母' | '兄弟姉妹' | 'その他';
  lastName: string;
  firstName: string;
  birthDate: string;
  isDependent: boolean;        // 扶養対象
  hasIncome: boolean;          // 所得あり
  annualIncome: number;        // 年間所得
  livesWith: boolean;          // 同居
  isDisabled: boolean;         // 障害者
  note: string;
}

export interface BankAccount {
  bankName: string;
  branchName: string;
  accountType: '普通' | '当座';
  accountNumber: string;
  accountHolder: string;
}

// 給与明細
export interface Payslip {
  id: string;
  employeeId: string;
  year: number;
  month: number;
  // 支給
  baseSalary: number;
  positionAllowance: number;
  commutingAllowance: number;
  housingAllowance: number;
  familyAllowance: number;
  overtimeAllowance: number;
  otherAllowance: number;
  totalEarnings: number;        // 総支給
  taxableEarnings: number;      // 課税対象（通勤手当除く）
  // 控除
  healthInsurance: number;      // 健康保険料
  pensionInsurance: number;     // 厚生年金保険料
  employmentInsurance: number;  // 雇用保険料
  longTermCareInsurance: number; // 介護保険料（40歳以上）
  incomeTax: number;            // 所得税（源泉）
  residentTax: number;          // 住民税
  otherDeductions: number;      // その他控除
  totalDeductions: number;      // 控除合計
  // 差引支給額
  netPay: number;
  // メタ
  paymentDate: string;
  notes: string;
  createdAt: string;
}

export type ViewMode = 'card' | 'list';

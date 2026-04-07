/** 円表記フォーマット */
export function formatYen(n: number): string {
  return `¥${n.toLocaleString('ja-JP')}`;
}

/** 万円表記 */
export function formatMan(n: number): string {
  return `${(n / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 1 })}万`;
}

/** 氏名 */
export function getFullName(emp: { lastName: string; firstName: string }): string {
  return `${emp.lastName} ${emp.firstName}`;
}

/** 年齢計算 */
export function calculateAge(birthDate: string): number {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

/** 日付フォーマット */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

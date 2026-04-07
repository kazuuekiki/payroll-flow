import type { Employee, FamilyMember } from '../types';

const LAST_NAMES = ['田中','佐藤','鈴木','高橋','伊藤','渡辺','山本','中村','小林','加藤','吉田','山田','佐々木','山口','松本','井上','木村','林','斎藤','清水','山崎','森','池田','橋本','石川','前田','藤田','後藤','岡田','長谷川','村上','近藤','石井','遠藤','青木','坂本','福田','太田','西村','藤井'];
const MALE_FIRST = ['太郎','健一','大輔','翔','拓也','直樹','和也','陽介','慎二','智也','悠人','蓮','颯太','大和','陽太','湊','陸','樹','悠真','蒼'];
const FEMALE_FIRST = ['美咲','花子','由美','優子','彩','彩花','麻衣','あかり','結衣','陽菜','凛','美羽','心春','咲良','葵','楓','莉子','詩織','紗良','千尋'];
const KANA_LAST: Record<string,string> = {'田中':'タナカ','佐藤':'サトウ','鈴木':'スズキ','高橋':'タカハシ','伊藤':'イトウ','渡辺':'ワタナベ','山本':'ヤマモト','中村':'ナカムラ','小林':'コバヤシ','加藤':'カトウ','吉田':'ヨシダ','山田':'ヤマダ','佐々木':'ササキ','山口':'ヤマグチ','松本':'マツモト','井上':'イノウエ','木村':'キムラ','林':'ハヤシ','斎藤':'サイトウ','清水':'シミズ','山崎':'ヤマザキ','森':'モリ','池田':'イケダ','橋本':'ハシモト','石川':'イシカワ','前田':'マエダ','藤田':'フジタ','後藤':'ゴトウ','岡田':'オカダ','長谷川':'ハセガワ','村上':'ムラカミ','近藤':'コンドウ','石井':'イシイ','遠藤':'エンドウ','青木':'アオキ','坂本':'サカモト','福田':'フクダ','太田':'オオタ','西村':'ニシムラ','藤井':'フジイ'};
const KANA_FIRST: Record<string,string> = {'太郎':'タロウ','健一':'ケンイチ','大輔':'ダイスケ','翔':'ショウ','拓也':'タクヤ','直樹':'ナオキ','和也':'カズヤ','陽介':'ヨウスケ','慎二':'シンジ','智也':'トモヤ','悠人':'ユウト','蓮':'レン','颯太':'ソウタ','大和':'ヤマト','陽太':'ヨウタ','湊':'ミナト','陸':'リク','樹':'イツキ','悠真':'ユウマ','蒼':'アオイ','美咲':'ミサキ','花子':'ハナコ','由美':'ユミ','優子':'ユウコ','彩':'アヤ','彩花':'アヤカ','麻衣':'マイ','あかり':'アカリ','結衣':'ユイ','陽菜':'ヒナ','凛':'リン','美羽':'ミウ','心春':'コハル','咲良':'サクラ','葵':'アオイ','楓':'カエデ','莉子':'リコ','詩織':'シオリ','紗良':'サラ','千尋':'チヒロ'};
const DEPARTMENTS = ['営業部','開発部','管理部','人事部','経理部','マーケティング部','カスタマーサポート部','企画部','品質管理部'];
const POSITIONS_M = ['一般','一般','一般','一般','主任','主任','係長','課長','部長'];
const BANKS = ['みずほ銀行','三菱UFJ銀行','三井住友銀行','りそな銀行','ゆうちょ銀行'];
const BRANCHES = ['新宿支店','渋谷支店','池袋支店','東京中央支店','本店','〇一八支店'];
const PREFECTURES = ['東京都','神奈川県','埼玉県','千葉県'];

// 決定的な擬似ランダム
function seedRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pad(n: number, len = 3): string {
  return String(n).padStart(len, '0');
}

function makeEmployee(idx: number): Employee {
  const rand = seedRand(idx * 31 + 7);
  const isFemale = rand() < 0.4;
  const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  const firstName = isFemale
    ? FEMALE_FIRST[Math.floor(rand() * FEMALE_FIRST.length)]
    : MALE_FIRST[Math.floor(rand() * MALE_FIRST.length)];

  // 年齢: 22-60
  const age = 22 + Math.floor(rand() * 38);
  const birthYear = 2026 - age;
  const birthMonth = 1 + Math.floor(rand() * 12);
  const birthDay = 1 + Math.floor(rand() * 28);

  // 入社: 入社時22-30歳想定
  const yearsOfService = Math.min(age - 22, Math.floor(rand() * 25));
  const hireYear = 2026 - yearsOfService;
  const hireMonth = 4;

  const dept = DEPARTMENTS[Math.floor(rand() * DEPARTMENTS.length)];
  const positionIdx = Math.min(POSITIONS_M.length - 1, Math.floor(yearsOfService / 4));
  const position = POSITIONS_M[positionIdx];

  // 給与: 役職と勤続で決まる
  const baseGrade = 200000 + yearsOfService * 8000 + positionIdx * 30000 + Math.floor(rand() * 30000);
  const baseSalary = Math.round(baseGrade / 1000) * 1000;
  const positionAllowance = positionIdx >= 4 ? 30000 + (positionIdx - 4) * 20000 : 0;
  const housingAllowance = rand() < 0.7 ? 15000 + Math.floor(rand() * 4) * 5000 : 0;
  const commutingAllowance = 8000 + Math.floor(rand() * 14) * 1000;

  // 家族
  const family: FamilyMember[] = [];
  const hasSpouse = age >= 28 && rand() < 0.55;
  let familyAllowance = 0;
  if (hasSpouse) {
    familyAllowance += 15000;
    const spouseHasIncome = rand() < 0.5;
    family.push({
      id: `f-${idx}-spouse`,
      relationship: '配偶者',
      lastName,
      firstName: isFemale ? MALE_FIRST[Math.floor(rand() * MALE_FIRST.length)] : FEMALE_FIRST[Math.floor(rand() * FEMALE_FIRST.length)],
      birthDate: `${birthYear + Math.floor(rand() * 6) - 3}-${pad(1 + Math.floor(rand() * 12), 2)}-${pad(1 + Math.floor(rand() * 28), 2)}`,
      isDependent: !spouseHasIncome,
      hasIncome: spouseHasIncome,
      annualIncome: spouseHasIncome ? Math.floor(rand() * 200) * 10000 : 0,
      livesWith: true,
      isDisabled: false,
      note: '',
    });
    // 子供
    const numChildren = Math.floor(rand() * 3);
    for (let c = 0; c < numChildren; c++) {
      familyAllowance += 8000;
      family.push({
        id: `f-${idx}-child-${c}`,
        relationship: '子',
        lastName,
        firstName: rand() < 0.5 ? FEMALE_FIRST[Math.floor(rand() * FEMALE_FIRST.length)] : MALE_FIRST[Math.floor(rand() * MALE_FIRST.length)],
        birthDate: `${2010 + Math.floor(rand() * 15)}-${pad(1 + Math.floor(rand() * 12), 2)}-${pad(1 + Math.floor(rand() * 28), 2)}`,
        isDependent: true,
        hasIncome: false,
        annualIncome: 0,
        livesWith: true,
        isDisabled: false,
        note: '',
      });
    }
  }

  const bonus = (baseSalary + positionAllowance) * 4 + Math.floor(rand() * 200000);
  const status: Employee['status'] = rand() < 0.97 ? '在籍' : (rand() < 0.5 ? '休職' : '退職');

  const bankName = BANKS[Math.floor(rand() * BANKS.length)];
  const branchName = BRANCHES[Math.floor(rand() * BRANCHES.length)];

  return {
    id: `emp-${pad(idx)}`,
    employeeNumber: `E${pad(idx)}`,
    lastName,
    firstName,
    lastNameKana: KANA_LAST[lastName] || lastName,
    firstNameKana: KANA_FIRST[firstName] || firstName,
    birthDate: `${birthYear}-${pad(birthMonth, 2)}-${pad(birthDay, 2)}`,
    hireDate: `${hireYear}-${pad(hireMonth, 2)}-01`,
    department: dept,
    position,
    employmentType: rand() < 0.92 ? '正社員' : (rand() < 0.5 ? '契約社員' : '派遣'),
    salary: {
      baseSalary,
      positionAllowance,
      commutingAllowance,
      housingAllowance,
      familyAllowance,
      overtimeAllowance: 0,
      otherAllowance: 0,
      bonus,
      grade: positionIdx >= 7 ? `M${positionIdx - 6}` : `S${positionIdx + 1}`,
      lastRaiseDate: '2025-04-01',
    },
    family,
    bankAccount: {
      bankName,
      branchName,
      accountType: '普通',
      accountNumber: pad(1000000 + idx * 137 + Math.floor(rand() * 99), 7),
      accountHolder: `${KANA_LAST[lastName] || lastName}${KANA_FIRST[firstName] || firstName}`,
    },
    address: `${PREFECTURES[Math.floor(rand() * PREFECTURES.length)]}${['新宿区','渋谷区','港区','世田谷区','横浜市','川崎市','さいたま市','千葉市'][Math.floor(rand() * 8)]}${1 + Math.floor(rand() * 5)}-${1 + Math.floor(rand() * 30)}-${1 + Math.floor(rand() * 20)}`,
    prefecture: PREFECTURES[Math.floor(rand() * PREFECTURES.length)],
    isHeadOfHousehold: !isFemale || rand() < 0.4,
    status,
  };
}

export const DUMMY_EMPLOYEES: Employee[] = Array.from({ length: 150 }, (_, i) => makeEmployee(i + 1));

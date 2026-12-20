/**
 * 오미쿠지 뽑기의 단계·확률표·하루 한도 상수다 (ADR-0035 2.5·6절). 순수 모듈이다.
 *
 * 단계 값은 분석 이벤트 값과 같다. 확률표는 십만분율이고 합이 100000 이다(ADR-0047 2.1). 확률표를 바꾸면 CR 이다.
 */

export type OmikujiGrade = "daeun" | "jungun" | "soun" | "botong" | "sohyung" | "junghyung" | "daehyung";

export const OMIKUJI_GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"] as const;

/**
 * 쪽지 판 열 등급의 값이다(ADR-0069 6절). `slips.ko.ts` 의 `OMIKUJI_SLIP_GRADES` 가 이 배열을 그대로 내보낸다.
 * 분석 이벤트 허용 값 표가 클라이언트 번들에서 큰 문구 풀을 끌어오지 않게 상수만 여기 둔다.
 */
export const OMIKUJI_SLIP_GRADE_VALUES = [
  "daikichi",
  "kichi",
  "chukichi",
  "shokichi",
  "hankichi",
  "suekichi",
  "sueshokichi",
  "shokyo",
  "kyo",
  "daikyo",
] as const;

export type OmikujiSlipGradeValue = (typeof OMIKUJI_SLIP_GRADE_VALUES)[number];

/** 결과·공유 화면과 분석 이벤트가 받는 등급이다. 옛 일곱 단계와 쪽지 열 등급을 함께 받는다. */
export type OmikujiAnyGrade = OmikujiGrade | OmikujiSlipGradeValue;

/** 흉 셋. 이 단계의 문구는 불안 표현·결제로 모는 표현·가격을 쓰지 않는다. */
export const HYUNG_GRADES = ["sohyung", "junghyung", "daehyung"] as const;

export const OMIKUJI_GRADE_NAMES_KO: Readonly<Record<OmikujiGrade, string>> = {
  daeun: "대운",
  jungun: "중운",
  soun: "소운",
  botong: "보통",
  sohyung: "소흉",
  junghyung: "중흉",
  daehyung: "대흉",
};

export const OMIKUJI_GRADE_WEIGHTS: Readonly<Record<OmikujiGrade, number>> = {
  daeun: 3750,
  jungun: 5625,
  soun: 9375,
  botong: 11250,
  sohyung: 42000,
  junghyung: 21000,
  daehyung: 7000,
};

/** 확률표 합이다. 십만분율이라 100000 이다. */
export const OMIKUJI_WEIGHT_TOTAL = 100000;

/** 단계별 백분율이다. 가중치를 1000 으로 나눈 값이다. */
export const OMIKUJI_GRADE_PERCENT: Readonly<Record<OmikujiGrade, number>> = Object.fromEntries(
  OMIKUJI_GRADES.map((grade) => [grade, OMIKUJI_GRADE_WEIGHTS[grade] / 1000]),
) as Record<OmikujiGrade, number>;

/**
 * roll(0 이상 100000 미만 정수)이 속한 누적 구간의 단계를 낸다.
 * 단계 순서는 `OMIKUJI_GRADES` 이고 각 구간은 [앞 단계까지의 합, 자기까지의 합) 이다.
 */
export function gradeForRoll(roll: number): OmikujiGrade {
  if (!Number.isInteger(roll) || roll < 0 || roll >= OMIKUJI_WEIGHT_TOTAL) {
    throw new RangeError(`gradeForRoll: roll 은 0 이상 ${OMIKUJI_WEIGHT_TOTAL} 미만 정수여야 한다 (${roll})`);
  }
  let upTo = 0;
  for (const grade of OMIKUJI_GRADES) {
    upTo += OMIKUJI_GRADE_WEIGHTS[grade];
    if (roll < upTo) return grade;
  }
  throw new RangeError(`gradeForRoll: 확률표 합이 ${OMIKUJI_WEIGHT_TOTAL} 에 못 미친다 (${upTo})`);
}

/**
 * 결과 화면이 본편 길(「생년월일로 교차운세 보기」)을 보여 줄 단계인지 낸다 (ADR-0050 6절).
 * 흉 단계(`HYUNG_GRADES`)면 거짓이고 길·보통 네 단계면 참이다.
 */
export function showsMainPath(grade: OmikujiGrade): boolean {
  return !(HYUNG_GRADES as readonly OmikujiGrade[]).includes(grade);
}

/** 확률표가 어긴 조건마다 한 줄을 낸다. 모두 지키면 빈 배열이다. */
export function validateGradeWeights(weights: Readonly<Record<OmikujiGrade, number>> = OMIKUJI_GRADE_WEIGHTS): readonly string[] {
  const violations: string[] = [];
  for (const grade of OMIKUJI_GRADES) {
    const weight = weights[grade];
    if (!Number.isInteger(weight) || weight <= 0) violations.push(`${grade} 가중치가 양의 정수가 아니다 (${weight})`);
  }
  const sum = (grades: readonly OmikujiGrade[]): number => grades.reduce((total, grade) => total + weights[grade], 0);
  const total = sum(OMIKUJI_GRADES);
  if (total !== OMIKUJI_WEIGHT_TOTAL) violations.push(`가중치 합이 ${OMIKUJI_WEIGHT_TOTAL} 이 아니다 (${total})`);
  const hyung = sum(HYUNG_GRADES);
  if (hyung !== 70000) violations.push(`흉 계열 합이 70000 이 아니다 (${hyung})`);
  const rest = sum(OMIKUJI_GRADES.filter((grade) => !(HYUNG_GRADES as readonly OmikujiGrade[]).includes(grade)));
  if (rest !== 30000) violations.push(`나머지 단계 합이 30000 이 아니다 (${rest})`);
  return violations;
}

export const OMIKUJI_DAILY_LIMIT = 3;

export type OmikujiDrawIndex = 1 | 2 | 3;

export type OmikujiInput = "shake" | "alt";

export type OmikujiVisit = "first" | "return" | "repeat";

export const OMIKUJI_VISITS = ["first", "return", "repeat"] as const;

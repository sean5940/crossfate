/**
 * 생년월일로 만 나이를 세는 순수 계산이다 (ADR-0036 2.1).
 *
 * 서버와 브라우저가 함께 쓴다. import 가 없고 실행기 시간대를 읽지 않는다.
 */

/** `YYYY-MM-DD` 꼴의 생년월일이다. 형식 검증은 `parseDate` 가 이미 마친 값을 받는다고 본다. */
export type IsoDate = string;

/** 2월 29일 출생은 윤년이 아닌 해에 3월 1일을 생일로 센다 (민법 160조 3항). */
export const FEB29_BIRTHDAY = "mar1" as const;

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * `at` 의 KST 달력 날짜를 기준으로 센 만 나이다. 생일 당일에 한 살 오른다.
 * (월, 일)을 견주므로 2월 29일 출생은 평년 2월 28일까지 한 살 모자라고 3월 1일에 오른다.
 */
export function ageOnKst(birthDate: IsoDate, at: Date): number {
  const [birthYear = 0, birthMonth = 0, birthDay = 0] = birthDate.split("-").map(Number);
  const kst = new Date(at.getTime() + KST_OFFSET_MS);
  const year = kst.getUTCFullYear();
  const month = kst.getUTCMonth() + 1;
  const day = kst.getUTCDate();
  const beforeBirthday = month < birthMonth || (month === birthMonth && day < birthDay);
  return year - birthYear - (beforeBirthday ? 1 : 0);
}

/** 기준 나이가 null 이면 누구도 막지 않는다. */
export function isUnderMinAge(birthDate: IsoDate, minAge: number | null, at: Date): boolean {
  if (minAge === null) return false;
  return ageOnKst(birthDate, at) < minAge;
}

/** 생년월일이 `at` 의 KST 오늘보다 뒤면 참이다. 아직 태어나지 않은 날짜다. */
export function isFutureBirthDate(birthDate: IsoDate, at: Date): boolean {
  return ageOnKst(birthDate, at) < 0;
}

/**
 * 생년월일 칸의 범위다. `max` 는 가장 늦게 태어난 사람의 날짜다.
 * 기준 나이가 없으면 오늘이고 숫자 N 이면 오늘에서 N 년을 뺀 날이다.
 * 2월 29일에서 N 년 전이 평년이면 2월 28일을 쓴다(그 사람은 3월 1일에 한 살 오른다).
 */
export function birthDateInputBounds(minAge: number | null, todayKst: IsoDate): { min: IsoDate; max: IsoDate } {
  const min = "1900-01-01";
  if (minAge === null) return { min, max: todayKst };

  const [year = 0, month = 0, day = 0] = todayKst.split("-").map(Number);
  const targetYear = year - minAge;
  const isLeap = (targetYear % 4 === 0 && targetYear % 100 !== 0) || targetYear % 400 === 0;
  const targetDay = month === 2 && day === 29 && !isLeap ? 28 : day;
  const pad = (n: number, width: number) => String(n).padStart(width, "0");
  return { min, max: `${pad(targetYear, 4)}-${pad(month, 2)}-${pad(targetDay, 2)}` };
}

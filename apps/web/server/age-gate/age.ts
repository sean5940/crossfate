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

/** 아직 폼에 연결하지 않은 뼈대다. 날짜 칸 범위는 뒤 task 가 채운다. */
export function birthDateInputBounds(minAge: number | null, todayKst: IsoDate): { min: IsoDate; max: IsoDate } {
  void minAge;
  void todayKst;
  return { min: "", max: "" };
}

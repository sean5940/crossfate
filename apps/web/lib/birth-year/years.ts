/** 나이표·해 소개·삼재 쪽의 해와 주소다. 순수 모듈이라 서버와 브라우저가 같이 쓴다. */

/** 나이표와 계산기가 받는 가장 이른 태어난 해다. 끝은 늘 올해다. */
export const BIRTH_YEAR_MIN = 1930;

/** `/year/<해>` 쪽이 있는 해다. 새해를 앞두고 다음 해를 더한다. */
export const YEAR_INFO_YEARS: readonly number[] = [2027];

export const AGE_PATH = "/age";
export const SAMJAE_PATH = "/samjae";

export const yearInfoPath = (year: number): string => `/year/${year}`;

/** 네 자리 숫자만 읽는다. `02027` 같은 주소와 목록에 없는 해는 null 이다. */
export function yearInfoOf(slug: string): number | null {
  const year = /^\d{4}$/.test(slug) ? Number(slug) : null;
  return year !== null && YEAR_INFO_YEARS.includes(year) ? year : null;
}

/** 찾는 해의 쪽이 아직 없으면 가장 가까운 해의 쪽을 준다. */
export function nearestYearInfo(year: number): number {
  return YEAR_INFO_YEARS.reduce((best, each) => (Math.abs(each - year) < Math.abs(best - year) ? each : best));
}

/** `from` 부터 `to` 까지 오름차순이다. */
export function yearsBetween(from: number, to: number): readonly number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

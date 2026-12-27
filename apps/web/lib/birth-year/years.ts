/** 나이표·해 소개·삼재 쪽의 해와 주소다. 순수 모듈이라 서버와 브라우저가 같이 쓴다. */

/** 나이표와 계산기가 받는 가장 이른 태어난 해다. 끝은 늘 올해다. */
export const BIRTH_YEAR_MIN = 1930;

/** `/year/<해>` 쪽이 있는 해다. 새해를 앞두고 다음 해를 더한다. */
export const YEAR_INFO_YEARS: readonly number[] = [2027, 2028];

/** `/age/<해>` 쪽이 있는 첫 해와 끝 해다. */
export const AGE_YEAR_MIN = 1941;
export const AGE_YEAR_MAX = 2020;

/**
 * 검색에 여는 해별 쪽이다. 사이트맵·대체 언어·구조화 데이터·robots·공유 그림이 모두 이 목록을 본다.
 * 한꺼번에 열지 않고 검색에 잡히는 것을 보며 늘린다. 목록 밖의 해도 열리지만 색인은 막는다.
 */
export const INDEXED_AGE_YEARS: readonly number[] = [1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999];

export const AGE_PATH = "/age";
export const SAMJAE_PATH = "/samjae";

export const yearInfoPath = (year: number): string => `/year/${year}`;
/** 해외 설날 쪽을 보내는 주소다. 표지는 착지 기록이 이미 받는 두 가지만 붙인다. */
export function abroadYearShareUrl(pageUrl: string): string {
  const url = new URL(pageUrl);
  url.searchParams.set("utm_source", "year_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}
export const ageYearPath = (year: number): string => `${AGE_PATH}/${year}`;

/** 네 자리 숫자만 읽는다. `02027` 같은 주소는 null 이다. */
const yearOfSlug = (slug: string): number | null => (/^\d{4}$/.test(slug) ? Number(slug) : null);

/** 쪽이 없는 해는 null 이다. */
export function yearInfoOf(slug: string): number | null {
  const year = yearOfSlug(slug);
  return year !== null && YEAR_INFO_YEARS.includes(year) ? year : null;
}

export const hasAgeYear = (year: number): boolean => year >= AGE_YEAR_MIN && year <= AGE_YEAR_MAX;

export function ageYearOf(slug: string): number | null {
  const year = yearOfSlug(slug);
  return year !== null && hasAgeYear(year) ? year : null;
}

/** 찾는 해의 쪽이 아직 없으면 가장 가까운 해의 쪽을 준다. */
export function nearestYearInfo(year: number): number {
  return YEAR_INFO_YEARS.reduce((best, each) => (Math.abs(each - year) < Math.abs(best - year) ? each : best));
}

/** `from` 부터 `to` 까지 오름차순이다. */
export function yearsBetween(from: number, to: number): readonly number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

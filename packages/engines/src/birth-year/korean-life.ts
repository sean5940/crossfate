/** 한국에서 한 사람이 지나는 해들이다. 태어난 해만 받으므로 생일에 따라 갈리는 몫은 따로 밝힌다. */

/** 2003년생부터는 1월부터 12월까지 태어난 아이가 함께 입학한다. */
const SAME_YEAR_ENTRY_FROM = 2003;
/** 1994년생부터 만 19세에 성년이 된다. 개정 민법이 2013년 7월 1일에 시행됐다. */
const ADULT_AT_19_FROM = 1994;

/** 초등학교에 들어가는 해다. `early` 는 1·2월생이 한 해 먼저 들어간 해이고 없으면 null 이다. */
export function koreanSchoolEntry(birthYear: number): { year: number; early: number | null } {
  return { year: birthYear + 7, early: birthYear < SAME_YEAR_ENTRY_FROM ? birthYear + 6 : null };
}

/** 민법의 성년이 되는 해다. 1993년생까지는 만 20세, 그 뒤는 만 19세다. */
export function koreanAdulthood(birthYear: number): { year: number; age: 19 | 20 } {
  const age = birthYear >= ADULT_AT_19_FROM ? 19 : 20;
  return { year: birthYear + age, age };
}

/** 환갑은 만 60세, 칠순·팔순·백 살은 세는나이로 치르는 해다. */
export function koreanFeasts(birthYear: number): {
  hwangap: number;
  chilsun: number;
  palsun: number;
  hundred: number;
} {
  return { hwangap: birthYear + 60, chilsun: birthYear + 69, palsun: birthYear + 79, hundred: birthYear + 99 };
}

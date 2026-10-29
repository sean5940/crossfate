/**
 * EU·영국 나라 코드의 독립 표다 (테스트 계획 1절 공통 규칙 "나라 코드 표").
 *
 * PRD 용어집 eu_uk_access·eu_uk_dependent_territory 의 순서대로 손으로 적었다.
 * 구현 상수 `EU_UK_COUNTRY_CODES` 를 import 하지 않는다. 구현 표를 그대로 돌리면 둘이 함께 틀려도 시험이 통과하기 때문이다.
 * 두 표가 같은지는 TC-global-launch-022 가 본다.
 */

/** EU 회원국 27개다. */
export const EU_MEMBER_TABLE = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE",
] as const;

/** 영국이다. */
export const UK_TABLE = ["GB"] as const;

/** EU·영국에 딸린 지역 10곳이다. */
export const DEPENDENT_TERRITORY_TABLE = ["GI", "IM", "JE", "GG", "AX", "RE", "GP", "MQ", "GF", "YT"] as const;

/** 셋을 이 순서로 이은 38개다. */
export const EU_UK_TABLE: readonly string[] = [...EU_MEMBER_TABLE, ...UK_TABLE, ...DEPENDENT_TERRITORY_TABLE];

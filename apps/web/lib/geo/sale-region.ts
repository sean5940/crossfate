/**
 * 접속한 나라로 판매 갈래를 정한다(ADR-0012 2절 「접속 갈래」).
 *
 * 나라 목록은 PRD 용어집 eu_uk_access·eu_uk_dependent_territory 그대로다. 그 밖의
 * 지역(MF 등)은 넣지 않는다. 막는 나라는 blocked.ts 값을 그대로 쓴다.
 *
 * Worker 진입점이 함께 쓸 수 있게 `@/` 별칭 없이 상대 경로로만 가져온다.
 */
import { BLOCKED_COUNTRIES } from "./blocked";

export type AccessKind = "blocked" | "eu_uk" | "kr" | "overseas" | "unknown";

export const EU_MEMBER_COUNTRY_CODES: readonly string[] = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
];
export const EU_UK_DEPENDENT_TERRITORY_CODES: readonly string[] = [
  "GI", "IM", "JE", "GG", "AX", "RE", "GP", "MQ", "GF", "YT",
];
export const EU_UK_COUNTRY_CODES: readonly string[] = [
  ...EU_MEMBER_COUNTRY_CODES,
  "GB",
  ...EU_UK_DEPENDENT_TERRITORY_CODES,
];
/** Cloudflare 가 나라를 모를 때(XX)와 Tor 접속(T1)에 주는 값이다. */
export const UNKNOWN_COUNTRY_CODES: readonly string[] = ["XX", "T1"];
export const BLOCKED_COUNTRY_CODES: readonly string[] = [...BLOCKED_COUNTRIES];

const EU_UK = new Set(EU_UK_COUNTRY_CODES);
const BLOCKED = new Set(BLOCKED_COUNTRY_CODES);

/** 앞뒤 공백을 떼고 대문자로 바꾼다. 두 글자 영문이 아니거나 XX·T1 이면 null 이다. */
export function normalizeCountry(raw: string | null | undefined): string | null {
  const code = raw?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  return UNKNOWN_COUNTRY_CODES.includes(code) ? null : code;
}

/** 막는 나라 → EU·영국 → 한국 → 그 밖 해외 순서로 본다. 나라를 모르면 unknown 이다. */
export function classifyAccess(country: string | null | undefined): AccessKind {
  const code = normalizeCountry(country);
  if (code === null) return "unknown";
  if (BLOCKED.has(code)) return "blocked";
  if (EU_UK.has(code)) return "eu_uk";
  if (code === "KR") return "kr";
  return "overseas";
}

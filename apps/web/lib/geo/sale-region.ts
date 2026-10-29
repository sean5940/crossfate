// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import { BLOCKED_COUNTRIES } from "./blocked";

export type AccessKind = "blocked" | "eu_uk" | "kr" | "overseas" | "unknown";

export const EU_MEMBER_COUNTRY_CODES: readonly string[] = [];
export const EU_UK_DEPENDENT_TERRITORY_CODES: readonly string[] = [];
export const EU_UK_COUNTRY_CODES: readonly string[] = [];
export const UNKNOWN_COUNTRY_CODES: readonly string[] = [];
export const BLOCKED_COUNTRY_CODES: readonly string[] = [...BLOCKED_COUNTRIES];

export function normalizeCountry(raw: string | null | undefined): string | null {
  void raw;
  return null;
}

export function classifyAccess(country: string | null | undefined): AccessKind {
  void country;
  return "unknown";
}

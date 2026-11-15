/**
 * 나라(언어판)별 기준 나이 설정의 타입과 상수다 (ADR-0036 2.2).
 *
 * 함수는 아직 뼈대이고 값은 뒤 task 가 채운다.
 * 운영자가 Node 로 읽는 계열과 함께 쓰므로 값 import 에 `@/` 별칭을 쓰지 않는다.
 */
import type { AppLocale } from "@/i18n/config";

export type AgeGateLocale = "ko" | "en";

/** null 은 기준 나이가 없다는 뜻이다. */
export type MinAge = number | null;

export interface AgeGateConfig {
  ko: MinAge;
  en: MinAge;
}

export const AGE_GATE_ENV_NAMES = { ko: "AGE_GATE_KO", en: "AGE_GATE_EN" } as const;

export const AGE_GATE_DEFAULTS = { ko: null, en: 13 } as const;

/** 이 에픽 전 기준이다. 꼴이 틀린 값과 ko·en 밖 언어판이 쓴다. */
export const LEGACY_MIN_AGE = 14;

export const MIN_AGE_RANGE = { min: 1, max: 19 } as const;

export function parseMinAge(raw: string | undefined): { value: MinAge | "default"; invalid: boolean } {
  void raw;
  return { value: "default", invalid: false };
}

export function ageGateConfigFrom(env: Readonly<Record<string, string | undefined>>): {
  config: AgeGateConfig;
  invalid: readonly ("AGE_GATE_KO" | "AGE_GATE_EN")[];
} {
  void env;
  return { config: { ...AGE_GATE_DEFAULTS }, invalid: [] };
}

export function minAgeFor(locale: AppLocale, config: AgeGateConfig): MinAge {
  void locale;
  void config;
  return null;
}

/**
 * 나라(언어판)별 기준 나이 설정의 타입과 상수다 (ADR-0036 2.2).
 *
 * 운영자가 Node 로 읽는 계열과 함께 쓰므로 값 import 에 `@/` 별칭을 쓰지 않는다.
 */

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
export const LEGACY_MIN_AGE: number = 14;

export const MIN_AGE_RANGE = { min: 1, max: 19 } as const;

/**
 * 환경값 글자 하나를 읽는다. 글자를 그대로 보고 공백 제거나 대소문자 접기를 하지 않는다.
 * 비었으면 언어판 기본값을 쓰라는 뜻이고 `off` 는 기준 나이 없음이다.
 * 1~19 의 십진 정수 글자만 숫자로 받고 그 밖은 14 로 떨어뜨리며 `invalid` 를 켠다.
 */
export function parseMinAge(raw: string | undefined): { value: MinAge | "default"; invalid: boolean } {
  if (raw === undefined || raw === "") return { value: "default", invalid: false };
  if (raw === "off") return { value: null, invalid: false };
  if (/^(?:[1-9]|1[0-9])$/.test(raw)) return { value: Number(raw), invalid: false };
  return { value: LEGACY_MIN_AGE, invalid: true };
}

export function ageGateConfigFrom(env: Readonly<Record<string, string | undefined>>): {
  config: AgeGateConfig;
  invalid: readonly ("AGE_GATE_KO" | "AGE_GATE_EN")[];
} {
  const invalid: ("AGE_GATE_KO" | "AGE_GATE_EN")[] = [];
  const read = (locale: AgeGateLocale): MinAge => {
    const name = AGE_GATE_ENV_NAMES[locale];
    const parsed = parseMinAge(env[name]);
    if (parsed.invalid) invalid.push(name);
    return parsed.value === "default" ? AGE_GATE_DEFAULTS[locale] : parsed.value;
  };
  return { config: { ko: read("ko"), en: read("en") }, invalid };
}

/** ko·en 밖 언어판은 설정과 무관하게 이 에픽 전 기준이다. */
export function minAgeFor(locale: string, config: AgeGateConfig): MinAge {
  if (locale === "ko") return config.ko;
  if (locale === "en") return config.en;
  return LEGACY_MIN_AGE;
}

/**
 * 광고로 열기 모드 스위치다 (ADR-0037 2.1·6절). 순수 모듈이다.
 *
 * 환경값 `MONETIZATION_MODE` 가 정확히 `ad` 이고 `AD_REWARDED_UNIT_PATH` 가 광고 단위 경로 꼴일 때만 광고 모드다.
 * 하나라도 없거나 틀리면 결제 모드로 남고 던지지 않는다. 설정을 잘못 넣었을 때 결제 모드로 남는 쪽이 안전하다.
 */

export type MonetizationMode = "pay" | "ad";

export const MONETIZATION_MODE_ENV = "MONETIZATION_MODE";
export const AD_REWARDED_UNIT_PATH_ENV = "AD_REWARDED_UNIT_PATH";

/** Ad Manager 광고 단위 경로 꼴이다. 예: `/1234567/crossfate_rewarded` */
export const AD_UNIT_PATH_PATTERN = /^\/[0-9]+(\/[A-Za-z0-9_.-]+)+$/;

export type MonetizationConfig = { mode: "pay"; unitPath: null } | { mode: "ad"; unitPath: string };

/** env 를 넘기지 않으면 process.env 를 읽는다. */
export function monetizationConfig(env: Readonly<Record<string, string | undefined>> = process.env): MonetizationConfig {
  const unitPath = env[AD_REWARDED_UNIT_PATH_ENV];
  if (env[MONETIZATION_MODE_ENV] === "ad" && unitPath !== undefined && AD_UNIT_PATH_PATTERN.test(unitPath)) {
    return { mode: "ad", unitPath };
  }
  return { mode: "pay", unitPath: null };
}

export function getMonetizationConfig(): MonetizationConfig {
  return monetizationConfig(process.env);
}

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

/** 환경값 `MONETIZATION_MODE` 가 가질 수 있는 값이다(ADR-0062 6절). 판정에 `ad_check` 를 쓰는 일은 TASK-1 몫이다. */
export type MonetizationModeValue = "pay" | "ad" | "ad_check";

/** 스위치가 읽는 환경값 묶음이다(ADR-0062 6절). `process.env` 도 이 꼴로 넘길 수 있다. */
export type MonetizationEnv = {
  MONETIZATION_MODE?: string;
  AD_REWARDED_UNIT_PATH?: string;
  AD_SSV_AD_UNIT?: string;
  AD_OPS_CHECK_KEY?: string;
};

/** 운영 점검 쿠키 이름이다(ADR-0062 6절). */
export const AD_OPS_CHECK_COOKIE = "ad_ops_check";

/** SSV 콜백 `ad_unit` 기대값의 꼴이다(ADR-0062 6절). */
const SSV_AD_UNIT_PATTERN = /^[A-Za-z0-9_./-]{1,200}$/;

export function isValidSsvAdUnit(value: string | undefined): boolean {
  return value !== undefined && SSV_AD_UNIT_PATTERN.test(value);
}

/** 광고 단위 경로 `/<네트워크 코드>/<단위>` 의 첫 조각이다. 예: `/1234567/a` → `1234567` */
export function networkCodeFromUnitPath(unitPath: string): string {
  return unitPath.split("/").find((part) => part.length > 0) ?? "";
}

export type MonetizationConfig = { mode: "pay"; unitPath: null } | { mode: "ad"; unitPath: string };

/**
 * env 를 넘기지 않으면 process.env 를 읽는다.
 * `opsCheckCookie` 는 ADR-0062 6절 자리만 먼저 둔 것이다. 이 판정에 쓰는 일은 TASK-1 몫이라 지금은 읽지 않는다.
 */
export function monetizationConfig(
  env: MonetizationEnv = process.env as MonetizationEnv,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 자리만 둔 인자다(TASK-1 이 판정에 쓴다)
  opsCheckCookie?: string | null,
): MonetizationConfig {
  const unitPath = env[AD_REWARDED_UNIT_PATH_ENV];
  if (env[MONETIZATION_MODE_ENV] === "ad" && unitPath !== undefined && AD_UNIT_PATH_PATTERN.test(unitPath)) {
    return { mode: "ad", unitPath };
  }
  return { mode: "pay", unitPath: null };
}

export function getMonetizationConfig(): MonetizationConfig {
  // `ProcessEnv` 는 네 칸을 이름으로 갖지 않아 약한 타입 검사에 걸린다. 값은 같은 문자열 사전이다.
  return monetizationConfig(process.env as MonetizationEnv);
}

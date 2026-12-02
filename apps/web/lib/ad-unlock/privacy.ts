/**
 * 광고 요청의 지역·GPC·아동 처리 판정이다 (ADR-0062 6절). 순수 모듈이라 서버와 브라우저가 함께 쓴다.
 *
 * 지금은 스텁이다. 타입·`REGULATED_COUNTRIES` 만 실제 값이고 함수는 지금 동작과 같은 값을 낸다.
 * 판정을 채우는 일은 TASK-1 몫이다.
 */

export type AdRegion = "regulated" | "rdp" | "other";

/** 동의 메시지를 받아야 하는 나라다: EU 27개국과 IS·LI·NO(유럽경제지역), GB, CH. */
export const REGULATED_COUNTRIES: ReadonlySet<string> = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO",
  "GB",
  "CH",
]);

export type AdGeo = { country: string | null; subdivision: string | null };

export type AdPrivacyContext = { region: AdRegion; gpc: boolean; childTreatment: boolean };

export type GptPrivacySettings = { nonPersonalizedAds: boolean; restrictDataProcessing: boolean; tagForAgeTreatment?: 1 };

/** 판정 입력이 없을 때 패널에 넘기는 값이다. 지역 판정을 잇기 전까지 서버 컴포넌트와 시험 진입점이 이 값을 쓴다. */
export const DEFAULT_AD_PRIVACY_CONTEXT: AdPrivacyContext = { region: "other", gpc: false, childTreatment: false };

// 아래 함수는 TASK-1 이 판정을 채운다. 인자는 6절 꼴을 지키려고 받아 두기만 한다.
/* eslint-disable @typescript-eslint/no-unused-vars */

export function resolveAdRegion(geo: AdGeo): AdRegion {
  return "other";
}

export function adGeoFromRequest(headers: Headers, cf?: { country?: string; regionCode?: string } | null): AdGeo {
  return { country: null, subdivision: null };
}

export function gpcFromHeaders(headers: Headers): boolean {
  return false;
}

export function childTreatmentFor(birthDates: readonly string[], nowMs: number): boolean {
  return false;
}

export function ageOnKstDay(birthDate: string, nowMs: number): number {
  return 0;
}

/** 지금 드라이버가 늘 거는 값(비맞춤형, 처리 제한 없음)을 낸다. */
export function adPrivacySettings(input: AdPrivacyContext & { tcfPersonalized: boolean | null }): GptPrivacySettings {
  return { nonPersonalizedAds: true, restrictDataProcessing: false };
}

/* eslint-enable @typescript-eslint/no-unused-vars */

import type { Metadata } from "next";

export const SITE_VERIFICATION_ENV: { readonly google: "GOOGLE_SITE_VERIFICATION"; readonly naver: "NAVER_SITE_VERIFICATION" } = {
  google: "GOOGLE_SITE_VERIFICATION",
  naver: "NAVER_SITE_VERIFICATION",
};

/**
 * 두 소유 확인 값. 앞뒤 공백을 뗀 값이고 비면 null 이다 (ADR-0064 6절). 스텁이라 늘 null 이다.
 * 몸체는 TASK-1 이 채운다.
 */
export function siteVerificationValues(
  _env?: Readonly<Record<string, string | undefined>>,
): { google: string | null; naver: string | null } {
  return { google: null, naver: null };
}

/** 구글·네이버 소유 확인 메타. 값이 비었거나 공백뿐이면 그 검색엔진은 뺀다. 둘 다 없으면 undefined. */
export function siteVerificationMetadata(
  env?: Readonly<Record<string, string | undefined>>,
): Metadata["verification"] | undefined {
  const source = env ?? process.env;
  const google = source[SITE_VERIFICATION_ENV.google]?.trim();
  const naver = source[SITE_VERIFICATION_ENV.naver]?.trim();
  if (!google && !naver) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(naver ? { other: { "naver-site-verification": naver } } : {}),
  };
}

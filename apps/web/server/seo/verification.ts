import type { Metadata } from "next";

export const SITE_VERIFICATION_ENV: { readonly google: "GOOGLE_SITE_VERIFICATION"; readonly naver: "NAVER_SITE_VERIFICATION" } = {
  google: "GOOGLE_SITE_VERIFICATION",
  naver: "NAVER_SITE_VERIFICATION",
};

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

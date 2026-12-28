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

/**
 * 애드센스가 이 사이트의 주인을 확인하는 표지다. 첫 화면에만 넣는다.
 * 광고를 띄우는 코드가 아니라 글 한 줄이라 쿠키를 만들지 않는다. 번호는 `public/ads.txt` 와 같다.
 */
export const ADSENSE_ACCOUNT_META = { "google-adsense-account": "ca-pub-9057219486986078" };

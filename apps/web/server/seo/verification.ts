/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-2 가 채운다.
import type { Metadata } from "next";

export const SITE_VERIFICATION_ENV: { readonly google: "GOOGLE_SITE_VERIFICATION"; readonly naver: "NAVER_SITE_VERIFICATION" } = {
  google: "GOOGLE_SITE_VERIFICATION",
  naver: "NAVER_SITE_VERIFICATION",
};

export function siteVerificationMetadata(
  env?: Readonly<Record<string, string | undefined>>,
): Metadata["verification"] | undefined {
  return undefined;
}

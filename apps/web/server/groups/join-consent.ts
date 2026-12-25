/**
 * 그룹 들어오기 폼의 동의 칸 자료다. 결과 입력 화면(`app/[locale]/birth/page.tsx`)과 같은 문구와 같은 방침 주소를 쓴다.
 * 동의를 받지 않는 언어(`lib/birth-consent.ts`)면 undefined 이고 칸을 그리지 않는다.
 */
import type { BirthConsentProps } from "@/components/forms/BirthConsent";
import { privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { asAppLocale } from "@/lib/start-intent";

export function joinConsent(locale: string): Omit<BirthConsentProps, "missing" | "onCheck"> | undefined {
  const copy = birthConsentCopy(locale);
  return copy && { copy, policyHref: privacyPolicyHref(asAppLocale(locale) ?? "en") };
}

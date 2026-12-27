/**
 * 생년월일·초대 폼의 개인정보 한 줄 요약과 안내 전문 (ADR-0029 6절). 서버 컴포넌트다.
 * 요약은 폼의 첫 자식, 안내 전문은 제출 버튼 바로 앞에 둔다. 둘 다 상자 없이 본문 크기 글로 그린다.
 * 요약 문구는 `i18n/epic-20261104-forms.json` 에서 읽는다.
 */
import type { JSX } from "react";

import { Link } from "@/components/ui/Link";
import { copyLocaleOf, type AppLocale } from "@/i18n/config";
import formsDictionary from "@/i18n/epic-20261104-forms.json";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";
import { localeScreens } from "@/i18n/locale-screens";
import { legalPath } from "@/i18n/public-path";

/** 02 는 생년월일 화면, 06 은 초대 화면이다. */
export type FormScreen = "02" | "06";

/** 이 에픽 폼 요소의 `data-ux-key` 값이다. */
export function formUxKey(screen: FormScreen, name: string): string {
  return `ux.epic_20261104.${screen}.${name}`;
}

export interface PrivacySummaryProps {
  screen: FormScreen;
  text: string;
  linkLabel: string;
  href: string;
}

export function PrivacySummary({ screen, text, linkLabel, href }: PrivacySummaryProps): JSX.Element {
  return (
    <p data-ux-key={formUxKey(screen, "privacy_summary")} className="text-base leading-relaxed text-[var(--color-muted)]">
      {text}{" "}
      <Link
        href={href}
        data-ux-key={formUxKey(screen, "privacy_policy_link")}
        className="inline-flex min-h-11 items-center font-bold text-[var(--color-gold-soft)] underline underline-offset-4"
      >
        {linkLabel}
      </Link>
    </p>
  );
}

/** 안내 전문을 문장 끝 부호(`.`·`!`·`?`) 뒤 공백에서 나눈다. 일본어·중국어 문장 끝 부호는 뒤에 공백이 없어 바로 나눈다. 태국어는 문장 끝 부호가 없어 글 안의 줄바꿈에서 나눈다. 빈 조각은 버린다. */
export function splitNoticeSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|(?<=[\u3002\uff01\uff1f])|\n/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== "");
}

export interface PrivacyNoticeProps {
  screen: FormScreen;
  text: string;
}

/** 개인정보 안내 전문이다. 문장마다 항목 하나인 상자 없는 목록이다. */
export function PrivacyNotice({ screen, text }: PrivacyNoticeProps): JSX.Element {
  return (
    <ul data-ux-key={formUxKey(screen, "privacy_notice")} className="space-y-1.5 text-base leading-relaxed text-[var(--color-muted)]">
      {splitNoticeSentences(text).map((sentence) => (
        <li key={sentence}>{sentence}</li>
      ))}
    </ul>
  );
}

export interface FormPrivacyMessages {
  summary: string;
  policyLink: string;
}

export function getFormPrivacyMessages(locale: AppLocale): FormPrivacyMessages {
  return localeScreens(locale)?.formPrivacy ?? formsDictionary[copyLocaleOf(locale)].formPrivacy;
}

/** 로캘에 맞는 개인정보처리방침 주소다. */
export function privacyPolicyHref(locale: AppLocale): string {
  return legalPath(locale, PRIVACY_SLUG);
}

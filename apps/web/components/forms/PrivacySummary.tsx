/**
 * 생년월일·초대 폼 아래 개인정보 한 줄 안내 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. 문구는 `i18n/epic-20261104-forms.json` 에서 읽는다.
 */
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import formsDictionary from "@/i18n/epic-20261104-forms.json";

export interface PrivacySummaryProps {
  screen: "02" | "06";
  text: string;
  linkLabel: string;
  href: string;
}

export function PrivacySummary(props: PrivacySummaryProps): JSX.Element {
  void props;
  return <></>;
}

export interface FormPrivacyMessages {
  summary: string;
  policyLink: string;
}

type FormsDictionaryLocale = (typeof formsDictionary)["ko"];

const FORMS_DICTIONARY: Readonly<Record<string, FormsDictionaryLocale>> = formsDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getFormPrivacyMessages(locale: AppLocale): FormPrivacyMessages {
  const messages = Object.hasOwn(FORMS_DICTIONARY, locale) ? FORMS_DICTIONARY[locale] : undefined;
  return (messages ?? formsDictionary.ko).formPrivacy;
}

/** 스텁이다. 처리방침 주소는 구현 task 가 채운다. */
export function privacyPolicyHref(locale: AppLocale): string {
  void locale;
  return "";
}

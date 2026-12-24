"use client";

/**
 * 결제·초대·궁합 화면의 `loading.tsx` 가 그리는 불러오는 중 표시다.
 * `loading.tsx` 는 `params` 를 받지 못하므로 로캘을 `useParams()` 에서 읽어 문구를 고른다.
 * 전 로캘 사전이 브라우저 번들로 가지 않게 `i18n/messages` 대신 이 에픽 사전 JSON 을 직접 읽는다.
 * 로캘이 문자열이 아니거나 사전에 없으면 한국어 문구다.
 */
import { useParams } from "next/navigation";
import type { JSX } from "react";

import checkoutDictionary from "@/i18n/epic-20261104-checkout.json";
import formsDictionary from "@/i18n/epic-20261104-forms.json";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { LOCALE_CLIENT_COPY } from "@/i18n/locale-client";
import { LOCALE_RESULT_SCREEN } from "@/i18n/result-screen";

import { PageLoadingIndicator } from "./PageLoadingIndicator";

type Labels = { readonly ko: string; readonly en: string; readonly [locale: string]: string };

const SCREENS = {
  checkout: {
    uxKey: "ux.epic_20261104.04.loading_indicator",
    labels: { ko: checkoutDictionary.ko.checkout.loading, en: checkoutDictionary.en.checkout.loading },
  },
  invite: {
    uxKey: "ux.epic_20261104.06.loading_indicator",
    labels: {
      ko: formsDictionary.ko.invite.loading,
      en: formsDictionary.en.invite.loading,
      ...Object.fromEntries(Object.entries(LOCALE_CLIENT_COPY).map(([locale, copy]) => [locale, copy.inviteLoading])),
    },
  },
  match: {
    uxKey: "ux.epic_20261104.07.loading_indicator",
    // 궁합 화면은 ko·en 밖 로캘도 그 로캘 파일(`i18n/<로캘>/result-screen.json`)의 글을 쓴다.
    labels: {
      ...Object.fromEntries(Object.entries(LOCALE_RESULT_SCREEN).map(([locale, messages]) => [locale, messages.match.loading])),
      ko: resultDictionary.ko.match.loading,
      en: resultDictionary.en.match.loading,
    },
  },
} satisfies Record<string, { uxKey: string; labels: Labels }>;

export type LoadingScreenName = keyof typeof SCREENS;

export function ScreenLoadingIndicator({ screen }: { screen: LoadingScreenName }): JSX.Element {
  const params = useParams<{ locale?: string | string[] }>();
  const { uxKey, labels }: { uxKey: string; labels: Labels } = SCREENS[screen];
  const locale = params?.locale;
  const label = typeof locale === "string" && Object.hasOwn(labels, locale) ? labels[locale] : undefined;
  return <PageLoadingIndicator uxKey={uxKey} label={label ?? (locale === undefined ? labels.ko : labels.en)} />;
}

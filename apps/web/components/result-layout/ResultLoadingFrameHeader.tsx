"use client";

/**
 * 불러오는 중 표시의 머리 칸이다(ADR-0016 6절, ADR-0054 2.3). 서비스 이름 줄 하나만 그린다.
 * `loading.tsx` 는 결과 데이터와 로캘 인자를 받지 않는다. 로캘은 `[locale]` 레이아웃이 감싼 `I18nProvider` 에서 먼저 읽고
 * 제공자 밖이면 `useParams()` 의 로캘, 그것도 없으면 한국어 이름이다. 던지지 않는다.
 * 유형 이름·그림·성격 설명은 결과가 오기 전이라 담지 않는다.
 */
import { useParams } from "next/navigation";
import type { JSX } from "react";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { useOptionalI18nLocale } from "@/i18n/client";

import { getResultServiceName } from "./messages";
import { ResultServiceNameLine } from "./ResultServiceNameLine";
import { LOADING_SERVICE_NAME_LINE_UX_KEY } from "./ux-key-2";

export function ResultLoadingFrameHeader(): JSX.Element {
  const providerLocale = useOptionalI18nLocale();
  const params = useParams<{ locale?: string | string[] }>();
  const paramLocale = typeof params?.locale === "string" ? params.locale : null;
  const locale: AppLocale = providerLocale ?? (paramLocale as AppLocale | null) ?? "ko";
  return <ResultServiceNameLine name={getResultServiceName(locale)} uxKey={LOADING_SERVICE_NAME_LINE_UX_KEY} />;
}

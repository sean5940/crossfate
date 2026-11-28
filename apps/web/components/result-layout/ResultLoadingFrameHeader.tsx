"use client";

/**
 * 불러오는 중 표시의 머리 칸이다(ADR-0016 6절, ADR-0054 2.3). 서비스 이름 줄 하나만 그린다.
 * `loading.tsx` 는 결과 데이터와 로캘 인자를 받지 않는다. 로캘은 `[locale]` 레이아웃이 감싼 `I18nProvider` 에서 읽는다.
 * 유형 이름·그림·성격 설명은 결과가 오기 전이라 담지 않는다.
 */
import type { JSX } from "react";

import { useI18n } from "@/i18n/client";

import { getResultServiceName } from "./messages";
import { ResultServiceNameLine } from "./ResultServiceNameLine";
import { LOADING_SERVICE_NAME_LINE_UX_KEY } from "./ux-key-2";

export function ResultLoadingFrameHeader(): JSX.Element {
  const { locale } = useI18n();
  return <ResultServiceNameLine name={getResultServiceName(locale)} uxKey={LOADING_SERVICE_NAME_LINE_UX_KEY} />;
}

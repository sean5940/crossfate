"use client";

/**
 * 불러오는 중 표시의 머리 칸이다(ADR-0016 6절, ADR-0054 2.3). 서비스 이름 줄 하나만 그린다.
 * `loading.tsx` 는 결과 데이터와 로캘 인자를 받지 않아 로캘은 `useParams()` 에서 읽는다. 읽지 못하면 한국어 이름이다.
 * 유형 이름·그림·성격 설명은 결과가 오기 전이라 담지 않는다.
 */
import { useParams } from "next/navigation";
import type { JSX } from "react";

import { getResultServiceNameForParam } from "./messages";
import { ResultServiceNameLine } from "./ResultServiceNameLine";
import { LOADING_SERVICE_NAME_LINE_UX_KEY } from "./ux-key-2";

export function ResultLoadingFrameHeader(): JSX.Element {
  const params = useParams<{ locale?: string | string[] }>();
  return <ResultServiceNameLine name={getResultServiceNameForParam(params?.locale)} uxKey={LOADING_SERVICE_NAME_LINE_UX_KEY} />;
}

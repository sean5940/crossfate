"use client";

/**
 * 열기 전 표시와 열어보기 버튼의 스텁이다 (ADR-0006 6절 `PreOpenBlock`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그리고 요청을 보내지 않는다. 채울 때 요청은 `fetch(endpoint, { method: "POST", ... })` 이고 200 이면 `onOpened(응답 body)` 를 부른다.
 */

import type { PeriodProduct } from "@/server/purchases/purchase-store";

import type { PreOpenMessages } from "./messages";

export interface PreOpenBlockProps<B> {
  screen: "01" | "03" | "07" | "09";
  product: PeriodProduct;
  toc: readonly string[];
  messages: PreOpenMessages;
  request: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string };
  onOpened(body: B): void;
  /** 기본값은 '/api/fortune-calendar/open' 이다. */
  endpoint?: string;
}

export function PreOpenBlock<B>(_props: PreOpenBlockProps<B>) {
  return <div />;
}

/**
 * 결과 화면을 한 문맥으로 그려 읽는 도우미다. node 환경 전용이다 (TC-014·016·017·019·020·021·024).
 *
 * - `creator` 는 결과를 만든 브라우저, `other` 는 쿠키 없는 다른 브라우저다.
 * - 문서는 읽는 함수가 끝나면 닫는다. 읽는 함수는 문서 밖으로 요소를 내보내지 않고 값만 돌려준다.
 */

import type { AppLocale } from "@/i18n/config";
import type { followLuckDeepEntryForTest } from "@/test-support/luck-deep-entry-flow";

import { renderStreamDocument } from "../../epic-20261102/support/tc-helpers";
import { renderResultDocument, useCreator, useOtherBrowser } from "./result-world";

export type ContextKind = "creator" | "other";

export const CONTEXTS: readonly ContextKind[] = ["creator", "other"];

export const CONTEXT_LABEL: Readonly<Record<ContextKind, string>> = { creator: "결과를 만든 브라우저", other: "다른 브라우저" };

/** 문맥을 고르고 결과 화면을 그려 `read` 가 돌려준 값을 낸다. */
export async function readInContext<T>(kind: ContextKind, locale: AppLocale, resultId: string, read: (document: Document) => T): Promise<T> {
  if (kind === "creator") useCreator(resultId);
  else useOtherBrowser(resultId, "none");

  const rendered = await renderResultDocument(locale, resultId);
  try {
    return read(rendered.document);
  } finally {
    rendered.close();
  }
}

/** 판매 화면 시험 진입점에 넘기는 입력이다. 나라와 판매 열림을 렌더마다 명시한다. */
export interface SaleRenderInput {
  locale: AppLocale;
  country: string | null;
  salesOpen: boolean;
  resultId: string;
}

function useContextOf(kind: ContextKind, resultId: string): void {
  if (kind === "creator") useCreator(resultId);
  else useOtherBrowser(resultId, "none");
}

/**
 * 문맥을 고르고 판매 화면 시험 진입점(ADR-0012 `resultPageElement`)으로 결과 화면을 그려 `read` 가 돌려준 값을 낸다.
 * `read` 는 문서와 렌더 HTML 을 받는다. 진입 문구 글을 HTML 에서 세는 TC 가 HTML 을 쓴다.
 * 시험 진입점 모듈은 안에서 접속 나라 읽기를 대체하므로 페이지 모듈보다 먼저 불러야 한다.
 * 구매 기록은 시험 진입점이 읽지 않아 `seedPurchaseState` 가 건 저장소 대체가 정한다.
 */
export async function readSaleInContext<T>(kind: ContextKind, input: SaleRenderInput, read: (document: Document, html: string) => T): Promise<T> {
  useContextOf(kind, input.resultId);

  const { resultPageElement } = await import("@/components/global-launch/__tests__/sale-screens");
  const { getPurchaseStore } = await import("@/server/purchases/purchase-store");
  const rendered = await renderStreamDocument(
    resultPageElement({ locale: input.locale, country: input.country, salesOpen: input.salesOpen, store: getPurchaseStore(), id: input.resultId }),
  );
  try {
    return read(rendered.document, rendered.html);
  } finally {
    rendered.close();
  }
}

/**
 * 문맥을 고른 뒤 `followLuckDeepEntryForTest` 를 부른다. 그 함수는 문맥을 모르므로 부르기 직전에 정한다.
 * 판매 화면 시험 진입점(`sale-screens`)을 먼저 불러 접속 나라 읽기 대체를 걸어 둔다.
 * 따라가기 모듈은 결제 화면 본문(`checkout-page`)을 머리에서 불러오므로, 그 모듈이 먼저 불리면 결제 화면이 대체 전 접속 나라 읽기를 잡는다.
 * 그러면 진입이 가는 결제 화면이 시험 입력(나라·판매 열림)이 아니라 환경 값으로 판매를 판정해 영어 판에서 404 가 난다.
 */
export async function followInContext(kind: ContextKind, input: Parameters<typeof followLuckDeepEntryForTest>[0]): ReturnType<typeof followLuckDeepEntryForTest> {
  useContextOf(kind, input.resultId);
  await import("@/components/global-launch/__tests__/sale-screens");
  const { followLuckDeepEntryForTest } = await import("@/test-support/luck-deep-entry-flow");
  return followLuckDeepEntryForTest(input);
}

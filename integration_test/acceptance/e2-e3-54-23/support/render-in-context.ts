/**
 * 결과 화면을 한 문맥으로 그려 읽는 도우미다. node 환경 전용이다 (TC-014·016·017·019·020·021·024).
 *
 * - `creator` 는 결과를 만든 브라우저, `other` 는 쿠키 없는 다른 브라우저다.
 * - 문서는 읽는 함수가 끝나면 닫는다. 읽는 함수는 문서 밖으로 요소를 내보내지 않고 값만 돌려준다.
 */

import type { AppLocale } from "@/i18n/config";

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

/**
 * 결과 페이지를 서버 렌더해 jsdom 문서로 읽는 도움이다. 렌더 길은 앞 에픽 인수 시험 도움(`page-render.ts`)을 그대로 쓴다.
 * 유료 안내 자리 골든(TASK-0a)이 이 길과 같은 대표 결과 `R_MAIN` 으로 뽑혔으므로 이 에픽 시험도 같은 길로 견준다.
 *
 * 모듈 대체(`vi.mock`)는 호이스팅 때문에 도움이 대신 걸 수 없다. 시험 파일이 `page-render.ts` 머리 안내의 줄을 복사하고
 * 상대 경로 `./` 를 `../../../integration_test/acceptance/result-expectation-gap/` 로 바꾼다.
 *
 * 출생 입력 픽스처 P1·P2 는 앞 에픽 대표 결과 `R_MAIN`·`R_SECOND` 로 갈음한다(구현 문서 「판정 요약」).
 */
import { expect } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, found, settle } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { loadRepresentatives } from "../../../../integration_test/acceptance/result-expectation-gap/head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "../../../../integration_test/acceptance/result-expectation-gap/page-render";
import { creatorContext, otherBrowserContexts } from "../../../../integration_test/acceptance/result-expectation-gap/support/browser-context";
import type { BrowserContext } from "../../../../integration_test/acceptance/result-expectation-gap/support/browser-context";
import { parseHtml } from "../../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
import { createReadingSource, useReadingSource } from "../../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "../../../../integration_test/acceptance/result-expectation-gap/support/store-swap";
import type { PurchaseState } from "../../../../integration_test/acceptance/result-expectation-gap/support/store-swap";

export { resetRenderContext };
export type { PurchaseState };

export interface Fixtures {
  /** P1 자리의 결과 id(대표 결과 R_MAIN)다. */
  p1: string;
  /** P2 자리의 결과 id(대표 결과 R_SECOND)다. */
  p2: string;
}

export async function loadFixtures(): Promise<Fixtures> {
  const { R_MAIN, R_SECOND } = await loadRepresentatives();
  return { p1: found(R_MAIN, "R_MAIN(P1)"), p2: found(R_SECOND, "R_SECOND(P2)") };
}

export type ContextName = "creator" | "other";

export function contextFor(name: ContextName, resultId: string): BrowserContext {
  return name === "creator" ? creatorContext(resultId) : (otherBrowserContexts(resultId)[0] as BrowserContext);
}

export const CONTEXTS: readonly ContextName[] = ["creator", "other"];

export interface Rendered {
  html: string;
  document: Document;
  close: () => void;
}

/** 결과 페이지를 렌더한다. 렌더가 던지면 실패 메시지에 위치를 싣고 실패한다. */
export async function renderResult(locale: AppLocale, resultId: string, state: PurchaseState, context: ContextName): Promise<Rendered> {
  useStore(purchaseStoreFor(state, resultId));
  useReactionStore(createMemoryReactionStore());
  useReadingSource(createReadingSource({}));
  useRenderContext(contextFor(context, resultId), resultId);
  const rendered = await settle(() => renderResultHtml(locale, resultId));
  resetRenderContext();
  expect(rendered.ok, rendered.ok ? "" : `${locale} ${state} ${context} ${resultId} 렌더: ${describeError(rendered.error)}`).toBe(true);
  const html = rendered.ok ? rendered.value : "";
  const { document, close } = parseHtml(html);
  return { html, document, close };
}

/** root 안에서 Key 가 같은 요소를 모두 낸다. */
export function byKey(root: ParentNode, key: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
}

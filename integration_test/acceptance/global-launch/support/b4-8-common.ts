/**
 * batch 4~8 시험 파일(eximbay-settle·start-checkout·start-outcome·checkout-price·offer-area)이 함께 쓰는 도우미다.
 *
 * - `ready`: 결제 시작 결과가 `ready` 라고 먼저 단언하고 그 결과를 좁혀 돌려준다. 스텁은 `ready` 를 내지 않으므로 assertion 으로 실패한다.
 * - `renderOk`: 렌더가 던지지 않았다고 먼저 단언하고 HTML 을 돌려준다. 던지면 사유를 단언 메시지에 싣는다.
 * - `textOfKey`: Key 가 달린 첫 요소의 보이는 글이다. 공백은 한 칸으로 줄인다. 없으면 null 이다.
 * - `textWithinKey`: 바깥 Key 요소 안에서 안쪽 Key 요소의 글을 찾는다. 바깥 요소가 없거나 안쪽이 없으면 null 이다.
 * - `countInsideKey`: 바깥 Key 요소 안에서 안쪽 Key 요소 수를 센다. 바깥 요소가 없으면 null 이다.
 * - `refundDocStrings`: 약관 JSON 에서 환불 정책 문서(slug `refund`)의 모든 문자열을 모은다. 배열이 아니거나 그 slug 가 없으면 전체 문자열을 낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { expect } from "vitest";
import type { ReactElement } from "react";

import type { StartCheckoutResult } from "@/server/global-launch/start-checkout";

import { describeError } from "../../open-to-unlock/support/assert-helpers";
import { withHtml } from "./dom";
import { renderHtml } from "./render";

export type ReadyResult = Extract<StartCheckoutResult, { status: "ready" }>;

/** `ready` 가 아니면 assertion 실패다. */
export function ready(result: StartCheckoutResult, what: string): ReadyResult {
  const shown = result.status === "rejected" ? `rejected ${result.code}` : result.status;
  expect(result.status, `${what} 결제 시작 결과 (실제 ${shown})`).toBe("ready");
  return result as ReadyResult;
}

/** 렌더가 던지지 않았다고 단언한다. */
export async function renderOk(what: string, make: () => Promise<ReactElement> | ReactElement): Promise<string> {
  const rendered = await renderHtml(make);
  expect(rendered.ok, `${what} 렌더${rendered.ok ? "" : `: ${describeError(rendered.error)}`}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

const collapse = (text: string | null | undefined): string => (text ?? "").replace(/\s+/g, " ").trim();

/** Key 가 달린 첫 요소의 글이다. 없으면 null 이다. */
export function textOfKey(html: string, key: string): string | null {
  return withHtml(html, (document) => {
    const element = document.querySelector(`[data-ux-key="${key}"]`);
    return element === null ? null : collapse(element.textContent);
  });
}

/** 같은 Key 가 달린 요소 수다. */
export function countOfKey(html: string, key: string): number {
  return withHtml(html, (document) => document.querySelectorAll(`[data-ux-key="${key}"]`).length);
}

/** 바깥 Key 요소 안의 안쪽 Key 요소 글이다. 어느 쪽이든 없으면 null 이다. */
export function textWithinKey(html: string, outerKey: string, innerKey: string): string | null {
  return withHtml(html, (document) => {
    const inner = document.querySelector(`[data-ux-key="${outerKey}"] [data-ux-key="${innerKey}"]`);
    return inner === null ? null : collapse(inner.textContent);
  });
}

/** 바깥 Key 요소 안의 안쪽 Key 요소 수다. 바깥 요소가 없으면 null 이다. */
export function countInsideKey(html: string, outerKey: string, innerKey: string): number | null {
  return withHtml(html, (document) => {
    const outer = document.querySelector(`[data-ux-key="${outerKey}"]`);
    return outer === null ? null : outer.querySelectorAll(`[data-ux-key="${innerKey}"]`).length;
  });
}

/** 바깥 Key 요소 안쪽 HTML 이다. 없으면 null 이다. */
export function innerHtmlWithinKey(html: string, outerKey: string): string | null {
  return withHtml(html, (document) => document.querySelector(`[data-ux-key="${outerKey}"]`)?.innerHTML ?? null);
}

function collectStrings(value: unknown, into: string[]): void {
  if (typeof value === "string") into.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, into);
  else if (value !== null && typeof value === "object") for (const item of Object.values(value)) collectStrings(item, into);
}

/** 환불 정책 문서(slug `refund`)의 모든 문자열이다. 그 문서를 못 찾으면 JSON 전체의 문자열이다. */
export function refundDocStrings(json: unknown): string[] {
  const strings: string[] = [];
  const refundDocs = Array.isArray(json)
    ? json.filter((doc) => typeof doc === "object" && doc !== null && (doc as { slug?: unknown }).slug === "refund")
    : [];
  collectStrings(refundDocs.length > 0 ? refundDocs : json, strings);
  return strings;
}

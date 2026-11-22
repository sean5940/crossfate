/**
 * `[data-ux-key]` 후보 목록으로 요소를 찾는 도우미와 클래스 판정 도우미다(테스트 계획 1절 「Key 표기와 현재 Key」).
 * 요소를 찾는 `[data-ux-key]` 가 후보 중 정확히 하나로 달린 요소 1개를 본다.
 * 시험 대상 심볼을 부르지 않는 DOM 도우미라 jsdom 시험에서만 쓴다.
 */

import { expect } from "vitest";

import { SPACING_UNIT_PX } from "./constants";

/** 후보 Key 가운데 하나가 달린 요소를 문서 순서대로 모두 낸다. */
export function findByKeys(root: ParentNode, keys: readonly string[]): HTMLElement[] {
  const selector = keys.map((key) => `[data-ux-key="${key}"]`).join(",");
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

/** 후보 Key 요소가 정확히 1개라고 단언하고 그 요소를 낸다. 아니면 단언 실패로 멈춘다. */
export function oneOfKeys(root: ParentNode, keys: readonly string[], label: string): HTMLElement {
  const list = findByKeys(root, keys);
  expect(list, `${label} 개수(후보 ${keys.join(" | ")})`).toHaveLength(1);
  return list[0] as HTMLElement;
}

/** `className` 을 공백으로 나눈 집합이다. 요소가 없으면 빈 배열이다. */
export function classesOf(el: Element | null | undefined): string[] {
  return (el?.getAttribute("class") ?? "").split(/\s+/).filter((name) => name !== "");
}

/** 음수 여백 클래스(`-mt-2` 같은 것)다. */
export const NEGATIVE_MARGIN_RE = /^-m[trblxy]?-/;
/** 부모 간격 규칙(`space-y-*`·`gap-*`)이다. */
export const PARENT_GAP_RE = /^(space-[xy]-|gap(-[xy])?-)/;
/** 비어 있는 문단에 있으면 높이를 만들거나 간격을 주는 클래스다. */
export const PARAGRAPH_BOX_RE = /^(m[trblxy]?-|p[trblxy]?-|h-|min-h-|leading-)/;

/** 클래스 가운데 `pattern` 에 맞는 것이다. */
export function matching(el: Element | null | undefined, pattern: RegExp): string[] {
  return classesOf(el).filter((name) => pattern.test(name));
}

/**
 * 간격 클래스 `prefix-N`(`mt-2`)과 음수 `-prefix-N` 의 합을 px 로 계산한다. 단위는 테스트 안 독립 값이다.
 * 계산하는 것은 `prefix` 가 `mt`·`mb`·`gap`·`gap-y`·`space-y`·`pt`·`pb` 처럼 숫자 하나를 받는 클래스뿐이다.
 */
export function spacingPx(el: Element | null | undefined, prefix: string): number {
  const re = new RegExp(`^(-?)${prefix}-(\\d+(?:\\.\\d+)?)$`);
  let total = 0;
  for (const name of classesOf(el)) {
    const hit = re.exec(name);
    if (hit !== null) total += (hit[1] === "-" ? -1 : 1) * Number(hit[2]) * SPACING_UNIT_PX;
  }
  return total;
}

/** 부모가 자식 사이마다 주는 간격(px)이다(`gap-N`·`gap-y-N`·`space-y-N`). */
export function parentGapPx(parent: Element | null | undefined): number {
  return spacingPx(parent, "gap") + spacingPx(parent, "gap-y") + spacingPx(parent, "space-y");
}

/** `a` 가 `b` 보다 문서에서 앞인가. */
export function precedes(a: Element | null | undefined, b: Element | null | undefined): boolean {
  if (a === null || a === undefined || b === null || b === undefined) return false;
  return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

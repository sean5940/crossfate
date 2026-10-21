/**
 * 약관 두 페이지의 「지금 판 본문」 판정에 쓰는 도구다 (AC-open-to-unlock-020·041, Q-open-to-unlock-31).
 * 페이지 아래 「이전 판」 접힘의 지난 판 글은 빼고 지금 판 본문 글(`currentVersionBodyText`)만 본다.
 *
 * - `expectCurrentVersionHelper()`: 도우미가 빈 글을 내 거짓으로 통과하거나 접힘을 떼지 못해 거짓으로 실패하는 일을 막는 확인 셋이다.
 *   페이지 판정보다 먼저 부른다.
 * - `expectPreviousVersionsPlacement(container)`: 접힘 Key 요소의 자리를 확인한다.
 * - `cloneWithoutFold`·`appendOutsideFold`·`appendInsideFold`: 렌더 결과를 복제해 접힘을 떼거나 접힘 밖과 안에 문장을 덧붙인다.
 * - `contrast168`·`expectContrast168`: 같은 판정이 접힘 밖의 168시간은 잡고 접힘 안의 168시간은 지나치는지 견준다.
 *
 * 대조는 절대값이 아니라 덧붙이기 전 대비 증분으로 읽는다. 스텁 위에서는 페이지에 접힘 Key 가 없어
 * 지난 판 글이 지금 판 본문 글에 섞이기 때문이다. 접힘 Key 가 달린 페이지에서는 두 읽기가 같다.
 * `bodyTextOf` 를 주입받아 시험이 손으로 짠 함수를 끼워 볼 수 있다.
 *
 * 앱 모듈 중 페이지 모듈(`refund-policy-page`)을 가져온다. 이 모듈을 쓰는 시험 파일은 `next/headers` 를 바꿔 끼워야 한다.
 */

import { expect } from "vitest";

import { PREVIOUS_VERSIONS_UX_KEY, currentVersionBodyText } from "@/components/open-step/refund-policy-page";

import { AC_RETIRED_LEGAL_SENTENCES, findAllByKey, follows } from "./widget-shared";

/** brief.md 5.3 표의 접힘 Key 둘이다. `UX_KEY_REGISTRY` 에는 아직 없어 여기에 따로 둔다. */
export const PREVIOUS_VERSIONS_REGISTRY_KEYS = [
  "uxkey:ux.open_to_unlock.03.previous_versions",
  "uxkey:ux.open_to_unlock.03.previous_versions_label",
] as const;

/** 접힘 머리글 Key 에서 `uxkey:` 를 뗀 값이다. */
export const PREVIOUS_VERSIONS_LABEL_KEY = PREVIOUS_VERSIONS_REGISTRY_KEYS[1].replace(/^uxkey:/, "");

/** 접힘 안에 있으면 안 되는 지금 판 본문 Key 의 요소 이름 앞머리다. */
const BODY_KEY_PREFIXES = ["open_terms", "clause_", "refund_clause_", "terms_clause_"] as const;

const SCREEN_03_KEY_PREFIX = "ux.open_to_unlock.03.";

/** 접힘 Key 요소를 찾는 선택자다. */
const FOLD_SELECTOR = `[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]`;

type BodyTextOf = (root: ParentNode) => string;

/** 텍스트만 가진 요소 하나를 만든다. */
export function textParagraph(doc: Document, text: string, tag: "p" | "h3" = "p"): Element {
  const element = doc.createElement(tag);
  element.textContent = text;
  return element;
}

/** 도우미 확인 셋이다. 어느 확인이 틀렸는지는 단언 메시지에 적는다. */
export function expectCurrentVersionHelper(): void {
  // (1) 상수가 레지스트리 Key 와 같다
  expect(PREVIOUS_VERSIONS_UX_KEY, "PREVIOUS_VERSIONS_UX_KEY 와 레지스트리 Key 의 `uxkey:` 뗀 값").toBe(
    PREVIOUS_VERSIONS_REGISTRY_KEYS[0].replace(/^uxkey:/, ""),
  );

  // (2) 접힘 안 문장은 빼고 밖 문장은 담으며 조각을 바꾸지 않는다
  const outsideSentence = "접힘 밖에 있는 다른 문장입니다.";
  const retired = AC_RETIRED_LEGAL_SENTENCES[0];
  const withFold = document.createElement("div");
  const fold = document.createElement("div");
  fold.setAttribute("data-ux-key", PREVIOUS_VERSIONS_UX_KEY);
  fold.append(textParagraph(document, retired));
  withFold.append(textParagraph(document, outsideSentence), fold);
  const textBefore = withFold.textContent;
  const bodyText = currentVersionBodyText(withFold);
  expect(bodyText, "도우미 확인 (2): 접힘 밖 문장을 담아야 한다").toContain(outsideSentence);
  expect(bodyText, "도우미 확인 (2): 접힘 안 문장을 담지 않아야 한다").not.toContain(retired);
  expect(withFold.textContent, "도우미 확인 (2): 호출 뒤에도 조각의 textContent 가 그대로여야 한다").toBe(textBefore);

  // (3) 접힘 Key 요소가 없으면 textContent 전체를 그대로 낸다
  const withoutFold = document.createElement("div");
  withoutFold.append(textParagraph(document, outsideSentence), textParagraph(document, retired));
  expect(currentVersionBodyText(withoutFold), "도우미 확인 (3): 접힘이 없으면 조각의 textContent 전체와 같아야 한다").toBe(withoutFold.textContent);
}

/**
 * 접힘 Key 요소의 자리를 확인하고 접힘 요소 수를 돌려준다. 0개나 1개여야 한다.
 * 0개면 페이지 전체가 지금 판 본문이라는 한 줄을 출력한다.
 * 1개면 머리글 Key 요소가 하나여야 한다. 접힘 안에 지금 판 본문 Key 요소가 없어야 한다.
 * 그런 Key 요소는 모두 문서 순서에서 접힘보다 앞에 있어야 한다.
 */
export function expectPreviousVersionsPlacement(container: ParentNode): number {
  const folds = findAllByKey(container, PREVIOUS_VERSIONS_UX_KEY);
  expect(folds.length, "접힘 Key 요소 수는 0개나 1개다").toBeLessThanOrEqual(1);
  const fold = folds[0];
  if (fold === undefined) {
    console.log("접힘 Key 요소 0개: 페이지 전체를 지금 판 본문으로 본다");
    return 0;
  }

  expect(findAllByKey(container, PREVIOUS_VERSIONS_LABEL_KEY), "접힘 머리글 Key 요소 수").toHaveLength(1);
  const bodyKeyed = Array.from(container.querySelectorAll("[data-ux-key]")).filter((element) => {
    const key = element.getAttribute("data-ux-key") ?? "";
    return key.startsWith(SCREEN_03_KEY_PREFIX) && BODY_KEY_PREFIXES.some((prefix) => key.slice(SCREEN_03_KEY_PREFIX.length).startsWith(prefix));
  });
  expect(
    bodyKeyed.filter((element) => fold.contains(element)).map((element) => element.getAttribute("data-ux-key")),
    "접힘 안에 든 지금 판 본문 Key 요소",
  ).toEqual([]);
  expect(
    bodyKeyed.filter((element) => element.contains(fold) || !follows(element, fold)).map((element) => element.getAttribute("data-ux-key")),
    "문서 순서에서 접힘보다 앞이 아닌 지금 판 본문 Key 요소",
  ).toEqual([]);
  return folds.length;
}

/** 깊은 복제에서 접힘 Key 요소와 그 안을 모두 뗀 복제본이다. 원본은 바꾸지 않는다. */
export function cloneWithoutFold(root: Element): Element {
  const clone = root.cloneNode(true) as Element;
  for (const fold of Array.from(clone.querySelectorAll(FOLD_SELECTOR))) fold.remove();
  return clone;
}

/** 복제본 첫 자식 앞에 노드를 덧붙인다. 접힘 밖이다. */
export function appendOutsideFold(clone: Element, nodes: readonly Element[]): void {
  clone.prepend(...nodes);
}

/** 복제본의 접힘 Key 요소 안에 노드를 덧붙인다. 접힘이 없으면 복제본 끝에 접힘 `div` 를 더해 그 안에 넣는다. */
export function appendInsideFold(clone: Element, nodes: readonly Element[]): void {
  let fold = clone.querySelector(FOLD_SELECTOR);
  if (fold === null) {
    fold = clone.ownerDocument.createElement("div");
    fold.setAttribute("data-ux-key", PREVIOUS_VERSIONS_UX_KEY);
    clone.append(fold);
  }
  fold.append(...nodes);
}

/** 글에서 `168시간` 표현이 나온 횟수다. */
export function count168(root: ParentNode, bodyTextOf: BodyTextOf): number {
  return (bodyTextOf(root).match(/168\s*시간/g) ?? []).length;
}

/** 대조에서 접힘 밖과 안에 덧붙이는 문장이다. */
const WINDOW_168_SENTENCE = "결제 확인 시각부터 168시간 안에 문의하면 환불합니다.";

/** 깊은 복제 셋(덧붙이지 않은 것·접힘 밖에 덧붙인 것·접힘 안에 덧붙인 것)의 168시간 횟수를 견준 증분이다. */
export function contrast168(page: Element, bodyTextOf: BodyTextOf): { outside: number; inside: number } {
  const doc = page.ownerDocument;
  const base = count168(page.cloneNode(true) as Element, bodyTextOf);

  const outsideClone = page.cloneNode(true) as Element;
  appendOutsideFold(outsideClone, [textParagraph(doc, WINDOW_168_SENTENCE)]);

  const insideClone = page.cloneNode(true) as Element;
  appendInsideFold(insideClone, [textParagraph(doc, WINDOW_168_SENTENCE)]);

  return { outside: count168(outsideClone, bodyTextOf) - base, inside: count168(insideClone, bodyTextOf) - base };
}

/** 접힘 밖에 덧붙이면 168시간 판정이 늘고 접힘 안에 덧붙이면 그대로임을 단언한다. 판정보다 먼저 부른다. */
export function expectContrast168(page: Element): void {
  const { outside, inside } = contrast168(page, currentVersionBodyText);
  expect(outside, "168시간 문장을 접힘 밖에 덧붙였을 때 늘어난 횟수").toBeGreaterThanOrEqual(1);
  expect(inside, "168시간 문장을 접힘 안에 덧붙였을 때 늘어난 횟수").toBe(0);
}

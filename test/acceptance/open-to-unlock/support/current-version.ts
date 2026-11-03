/**
 * 약관 두 페이지의 「지금 판 본문」 판정에 쓰는 도구다 (AC-open-to-unlock-020·041, Q-open-to-unlock-31).
 * 페이지 아래 「이전 판」 접힘의 지난 판 글은 빼고 지금 판 본문 글(`currentVersionBodyText`)만 본다.
 *
 * - `expectCurrentVersionHelper()`: 도우미가 빈 글을 내 거짓으로 통과하거나 접힘을 떼지 못해 거짓으로 실패하는 일을 막는 확인 셋이다.
 *   페이지 판정보다 먼저 부른다.
 * - `expectPreviousVersionsPlacement(container)`: 접힘 Key 요소의 자리를 확인한다.
 * - `cloneWithoutFold`·`appendOutsideFold`·`appendInsideFold`: 렌더 결과를 복제해 접힘을 떼거나 접힘 밖과 안에 문장을 덧붙인다.
 * - `contrast168`·`expectContrast168`: 같은 판정이 접힘 밖의 168시간은 잡고 접힘 안의 168시간은 지나치는지 견준다.
 * - `legalVerdictFailures`: 환불 정책과 이용약관 페이지의 최종 판정이다. 빈 배열이 통과다.
 * - `legalContrastDeltas`·`expectLegalContrasts`: 판정이 거짓으로 통과하지 않는지 대조 넷(가~라)으로 견준다.
 * - `parenthesisFailures`: 환불 정책 확정 문장의 법 조항 괄호가 Key 요소 글 안에 있는지 보는 판정이다. 빈 배열이 통과다.
 * - `parenthesisControlRows`·`expectParenthesisControls`·`expectRenderedContrastE`: 괄호 판정이 거짓으로 통과하지 않는지
 *   손으로 짠 조각 일곱과 렌더 결과의 대조 (마) 두 갈래로 견준다. 환불 정책 페이지만 쓴다.
 *
 * 대조는 절대값이 아니라 덧붙이기 전 대비 증분으로 읽는다. 스텁 위에서는 페이지에 접힘 Key 가 없어
 * 지난 판 글이 지금 판 본문 글에 섞이기 때문이다. 접힘 Key 가 달린 페이지에서는 두 읽기가 같다.
 * `bodyTextOf` 를 주입받아 시험이 손으로 짠 함수를 끼워 볼 수 있다.
 *
 * 앱 모듈 중 페이지 모듈(`refund-policy-page`)을 가져온다. 이 모듈을 쓰는 시험 파일은 `next/headers` 를 바꿔 끼워야 한다.
 */

import { expect } from "vitest";

import { PREVIOUS_VERSIONS_UX_KEY, currentVersionBodyText } from "@/components/open-step/refund-policy-page";

import { CITATION_TAIL, CONFIRMED_REFUND_WITHDRAWAL_LIMIT, timingFailuresIn } from "./legal-sentences";
import { AC_RETIRED_LEGAL_SENTENCES, findAllByKey, follows, registryKey, splitLegalSentences } from "./widget-shared";

/** brief.md 5.3 표의 접힘 Key 둘이다. `UX_KEY_REGISTRY` 에도 같은 값이 있지만 이 파일의 대조가 기대는 이름이라 그대로 둔다. */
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

/** 글에서 `needle` 이 나온 횟수다. 공백류는 한 칸으로 합쳐 센다. */
function occurrences(text: string, needle: string): number {
  return text.replace(/\s+/g, " ").split(needle).length - 1;
}

/** 옛 문장 다섯이 `text` 에 나온 횟수만큼 `label` 을 단 항목을 돌려준다. 같은 문장이 두 번이면 두 항목이다. */
function retiredSentenceHits(label: string, text: string): string[] {
  return AC_RETIRED_LEGAL_SENTENCES.flatMap((sentence) => Array.from({ length: occurrences(text, sentence) }, () => `${label}: ${sentence}`));
}

/**
 * 약관 페이지 판정이 잡는 실패 항목이다. 빈 배열이 통과다. 항목은 넷이다.
 * (a) 지금 판 본문 글에 나온 옛 문장 다섯. (b) 접힘 밖 요소의 `title`·`aria-label` 에 나온 옛 문장 다섯.
 * (c) `check168` 이면 지금 판 본문 글의 168시간 표현. (d) 접힘 밖 문장 조각 가운데 열어보기 기준이 아닌 때 문장.
 * 증분 비교가 이미 있는 같은 문장에 가려지지 않도록 문장 수가 아니라 나온 횟수만큼 항목을 만든다.
 */
export function legalVerdictFailures(root: Element, options: { bodyTextOf?: BodyTextOf; check168: boolean }): string[] {
  const bodyTextOf = options.bodyTextOf ?? currentVersionBodyText;
  const bodyText = bodyTextOf(root);
  const outsideFold = cloneWithoutFold(root);
  const attributeValues = [outsideFold, ...Array.from(outsideFold.querySelectorAll("*"))].flatMap((element) =>
    (["title", "aria-label"] as const).map((name) => element.getAttribute(name)).filter((value): value is string => value !== null),
  );

  return [
    ...retiredSentenceHits("지금 판 본문 글에 남은 옛 문장", bodyText),
    ...attributeValues.flatMap((value) => retiredSentenceHits("title·aria-label 에 남은 옛 문장", value)),
    ...(options.check168 ? Array.from({ length: count168(root, bodyTextOf) }, () => "지금 판 본문 글의 168시간 표현") : []),
    ...timingFailuresIn(splitLegalSentences(outsideFold)).map((piece) => `열어보기 기준이 아닌 때 문장: ${piece}`),
  ];
}

/** 각 대조에서 덧붙이기 전 대비 늘어난 실패 항목 수다. a 는 (가) b 는 (나) c 는 (다) d 는 (라) 대조다. */
export type LegalContrastDeltas = { a: number; b: number; c: number; d: number };

/**
 * 페이지 깊은 복제에 문장을 덧붙여 판정이 실패 항목을 얼마나 더 내는지 잰다. 대조마다 복제본을 새로 만든다.
 * (가) 접힘 밖에 옛 문장 하나. (나) 접힘 안에 같은 문장(terms 는 168시간 문장도). (다) 접힘 밖에 새 결제 기준 때 문장.
 * (라) 접힘 밖에 조항 제목과 때를 적지 않는 기존 문장(terms 는 「유료 콘텐츠」 제목도).
 */
export function legalContrastDeltas(
  page: Element,
  options: { variant: "refund" | "terms"; bodyTextOf?: BodyTextOf },
): LegalContrastDeltas {
  const doc = page.ownerDocument;
  const terms = options.variant === "terms";
  const verdictOptions = { bodyTextOf: options.bodyTextOf ?? currentVersionBodyText, check168: terms };
  const failureCount = (root: Element) => legalVerdictFailures(root, verdictOptions).length;
  const base = failureCount(page.cloneNode(true) as Element);
  const retired = AC_RETIRED_LEGAL_SENTENCES[0];

  const outsideRetired = page.cloneNode(true) as Element;
  appendOutsideFold(outsideRetired, [textParagraph(doc, retired)]);

  const insideRetired = page.cloneNode(true) as Element;
  appendInsideFold(insideRetired, [textParagraph(doc, retired), ...(terms ? [textParagraph(doc, WINDOW_168_SENTENCE)] : [])]);

  const outsideNewTiming = page.cloneNode(true) as Element;
  appendOutsideFold(outsideNewTiming, [textParagraph(doc, "결제 후에는 단순 변심에 의한 청약철회가 제한됩니다.")]);

  const outsideNeutral = page.cloneNode(true) as Element;
  appendOutsideFold(outsideNeutral, [
    ...(terms ? [textParagraph(doc, "유료 콘텐츠", "h3")] : []),
    textParagraph(doc, "청약철회가 제한되는 경우", "h3"),
    textParagraph(doc, "제7조(청약철회가 제한되는 경우)"),
    textParagraph(doc, "리포트가 열리는 때", "h3"),
    textParagraph(doc, "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다."),
  ]);

  return {
    a: failureCount(outsideRetired) - base,
    b: failureCount(insideRetired) - base,
    c: failureCount(outsideNewTiming) - base,
    d: failureCount(outsideNeutral) - base,
  };
}

/** 청약철회 제한 확정 문장을 담는 Key 요소의 Key 다. */
const WITHDRAWAL_LIMIT_KEY = registryKey("03", "refund_clause_withdrawal_limit");

/** 문장 하나를 이루는 블록 요소의 선택자다. */
const BLOCK_SELECTOR = "p, li, dd, td";

/** Key 요소가 속한 가장 가까운 블록 요소다. 요소 자신이 블록이면 부모에서 찾는다. 못 찾으면 null 이다. */
function nearestBlock(element: Element): Element | null {
  return (element.matches(BLOCK_SELECTOR) ? element.parentElement : element)?.closest(BLOCK_SELECTOR) ?? null;
}

/** 문서 순서에서 `element` 밖 뒤로 처음 오는 비지 않은 텍스트 노드의 글이다. 앞뒤 공백은 뗀다. 없으면 null 이다. */
function nextTextOutside(root: Element, element: Element): string | null {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (element.contains(node) || !follows(element, node)) continue;
    const text = (node.textContent ?? "").trim();
    if (text !== "") return text;
  }
  return null;
}

/**
 * 환불 정책 확정 문장의 법 조항 괄호가 Key 요소 글 안에 있는지 보는 판정이다. 빈 배열이 통과다. 정규식에는 플래그를 붙이지 않는다.
 * (a) Key 요소가 하나가 아니면 항목 하나를 쌓고 바로 돌려준다. 빈 입력이 거짓으로 통과하지 않게 맨 앞에 둔다.
 * (b) 요소 글이 괄호와 마침표로 끝나지 않는다. (c) 요소 밖 바로 뒤 글이 `(` 나 `.` 로 시작한다.
 * (d) 블록 글에서 마침표 뒤에 괄호가 온다. (e) 블록 글에서 괄호 뒤 마침표가 겹친다.
 */
export function parenthesisFailures(root: Element): string[] {
  const elements = findAllByKey(root, WITHDRAWAL_LIMIT_KEY);
  const element = elements[0];
  if (elements.length !== 1 || element === undefined) return [`청약철회 제한 Key 요소 수가 1이 아니다: ${elements.length}`];

  const failures: string[] = [];
  if (!(element.textContent ?? "").endsWith(CITATION_TAIL)) failures.push("요소 글이 법 조항 괄호와 마침표로 끝나지 않는다");

  const after = nextTextOutside(root, element);
  if (after !== null && /^[(.]/.test(after)) failures.push(`요소 밖 바로 뒤 글이 괄호나 마침표로 시작한다: ${after}`);

  const blockText = (nearestBlock(element) ?? element.parentElement)?.textContent ?? "";
  if (/다\.\s*\(전자상거래법/.test(blockText)) failures.push("블록 글에서 마침표 뒤에 법 조항 괄호가 온다");
  if (/\)\.\s*\./.test(blockText)) failures.push("블록 글에서 괄호 뒤 마침표가 겹친다");
  return failures;
}

type FragmentKind = "correct" | "pr84" | "empty" | "asP" | "blockDotParen" | "blockDoubleDot";

/** 요소 글과 바로 뒤 글은 맞고 블록 글의 떨어진 자리에만 틀린 꼴이 있는 조각의 뒤 글이다. (d)(e) 두 줄만 잡는다. */
const BLOCK_ONLY_TAILS: Record<"blockDotParen" | "blockDoubleDot", string> = {
  blockDotParen: ` 다음 문장입니다. ${CITATION_TAIL}`,
  blockDoubleDot: " 다음 문장입니다(참고). .",
};

/** Key 가 달린 요소를 만든다. */
function keyedElement(doc: Document, tag: "span" | "p", text: string): Element {
  const element = doc.createElement(tag);
  element.setAttribute("data-ux-key", WITHDRAWAL_LIMIT_KEY);
  element.textContent = text;
  return element;
}

/**
 * 손으로 짠 `div` 루트 조각이다.
 * correct 는 `p` 안 Key `span` 이 확정 문장 전체를 담고 뒤에 다른 문장이 오는 꼴이다.
 * pr84 는 `span` 이 괄호 앞에서 끝나고 괄호 조각이 뒤 텍스트 노드로 남은 꼴이다.
 * empty 는 빈 `div` 다. asP 는 Key 가 `p` 자신에 달리고 다음 형제 `p` 가 다른 문장을 담는 꼴이다.
 * blockDotParen·blockDoubleDot 은 correct 와 같되 뒤 문장에 (d)·(e) 가 잡을 꼴이 하나씩 든다.
 */
function buildFragment(kind: FragmentKind): Element {
  const doc = document;
  const root = doc.createElement("div");
  if (kind === "empty") return root;
  if (kind === "asP") {
    root.append(keyedElement(doc, "p", CONFIRMED_REFUND_WITHDRAWAL_LIMIT), textParagraph(doc, "다음 문장입니다."));
    return root;
  }
  const paragraph = doc.createElement("p");
  if (kind === "correct") {
    paragraph.append(keyedElement(doc, "span", CONFIRMED_REFUND_WITHDRAWAL_LIMIT), doc.createTextNode(" 다음 문장입니다."));
  } else if (kind === "blockDotParen" || kind === "blockDoubleDot") {
    paragraph.append(keyedElement(doc, "span", CONFIRMED_REFUND_WITHDRAWAL_LIMIT), doc.createTextNode(BLOCK_ONLY_TAILS[kind]));
  } else {
    const beforeCitation = `${CONFIRMED_REFUND_WITHDRAWAL_LIMIT.slice(0, -CITATION_TAIL.length)}.`;
    paragraph.append(keyedElement(doc, "span", beforeCitation), doc.createTextNode(CITATION_TAIL));
  }
  root.append(paragraph);
  return root;
}

/** Key 요소 바로 뒤에 텍스트 노드를 넣는다. Key 요소가 없으면 단언이 실패한다. 대조 (마) 의 입력이 실재함을 보장한다. */
export function appendSiblingText(root: Element, text: string): void {
  const element = findAllByKey(root, WITHDRAWAL_LIMIT_KEY)[0];
  expect(element, "대조 (마): 텍스트 노드를 붙일 청약철회 제한 Key 요소").toBeDefined();
  (element as Element).after(root.ownerDocument.createTextNode(text));
}

type ControlRow = { label: string; failures: string[]; expected: "통과" | "실패" };

/** 괄호 판정을 손으로 짠 조각 아홉에 돌린 결과다. */
export function parenthesisControlRows(): ControlRow[] {
  const withSibling = (text: string): Element => {
    const fragment = buildFragment("correct");
    appendSiblingText(fragment, text);
    return fragment;
  };
  const rows: ReadonlyArray<readonly [string, Element, "통과" | "실패"]> = [
    ["올바른 조각", buildFragment("correct"), "통과"],
    ["PR #84 꼴 틀린 조각(괄호가 요소 밖 텍스트 노드)", buildFragment("pr84"), "실패"],
    ["올바른 조각 + 대조 (마) 갈래 1(요소 바로 뒤에 괄호 조각 텍스트 노드)", withSibling(CITATION_TAIL), "실패"],
    ["올바른 조각 + 대조 (마) 갈래 2(요소 바로 뒤에 마침표 텍스트 노드)", withSibling("."), "실패"],
    ["빈 입력(요소 없음)", buildFragment("empty"), "실패"],
    ["올바른 조각 + 요소 바로 뒤 공백 텍스트 노드", withSibling("\n  "), "통과"],
    ["Key 가 p 자신에 달린 올바른 조각", buildFragment("asP"), "통과"],
    ["블록의 떨어진 자리에 마침표 뒤 법 조항 괄호", buildFragment("blockDotParen"), "실패"],
    ["블록의 떨어진 자리에 괄호 뒤 마침표 겹침", buildFragment("blockDoubleDot"), "실패"],
  ];
  return rows.map(([label, root, expected]) => ({ label, failures: parenthesisFailures(root), expected }));
}

/** 괄호 판정이 올바른 조각은 통과시키고 틀린 조각·대조 (마)·빈 입력은 잡는지 단언한다. 결과 표는 로그로 낸다. 판정보다 먼저 부른다. */
export function expectParenthesisControls(): void {
  const rows = parenthesisControlRows();
  const lines = rows.map((row) => `| ${row.label} | ${row.failures.length === 0 ? "통과" : "실패"} | ${row.expected} |`);
  console.log(["| 대조 | 판정 | 기대 |", "|---|---|---|", ...lines].join("\n"));
  for (const row of rows) {
    expect(row.failures.length === 0 ? "통과" : "실패", `괄호 판정 대조 「${row.label}」 실패 항목: ${row.failures.join(" / ")}`).toBe(row.expected);
  }
}

/** 렌더 결과 복제에 대조 (마) 두 갈래를 넣으면 괄호 판정의 실패 항목이 넣기 전보다 늘어남을 단언한다. 최종 괄호 판정보다 먼저 부른다. */
export function expectRenderedContrastE(page: Element): void {
  const baseCount = parenthesisFailures(page).length;
  for (const [branch, text] of [
    ["갈래 1(괄호 조각 텍스트 노드)", CITATION_TAIL],
    ["갈래 2(마침표 텍스트 노드)", "."],
  ] as const) {
    const clone = page.cloneNode(true) as Element;
    appendSiblingText(clone, text);
    expect(parenthesisFailures(clone).length, `대조 (마) ${branch}: 요소 바로 뒤에 붙이면 괄호 판정 실패 항목이 늘어야 한다`).toBeGreaterThan(baseCount);
  }
}

/** 대조 넷을 단언한다. (가)(다) 는 실패 항목이 늘고 (나)(라) 는 그대로여야 한다. 판정보다 먼저 부른다. */
export function expectLegalContrasts(page: Element, variant: "refund" | "terms"): void {
  const deltas = legalContrastDeltas(page, { variant });
  const message = `대조 증분 (가)=${deltas.a} (나)=${deltas.b} (다)=${deltas.c} (라)=${deltas.d}`;
  expect(deltas.a, `${message}: (가) 접힘 밖에 옛 문장을 덧붙이면 실패 항목이 늘어야 한다`).toBeGreaterThanOrEqual(1);
  expect(deltas.b, `${message}: (나) 접힘 안에 덧붙이면 실패 항목이 그대로여야 한다`).toBe(0);
  expect(deltas.c, `${message}: (다) 접힘 밖에 새 결제 기준 때 문장을 덧붙이면 실패 항목이 늘어야 한다`).toBeGreaterThanOrEqual(1);
  expect(deltas.d, `${message}: (라) 접힘 밖에 조항 제목과 기존 문장을 덧붙여도 실패 항목이 그대로여야 한다`).toBe(0);
}

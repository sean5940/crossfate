/**
 * TASK-1 몫 인수 시험(`task1-shared-page.test.ts`·`task1-events.test.tsx`)이 함께 쓰는 도우미다.
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. node·jsdom 두 환경에서 불러온다.
 *
 * - `outcomeOf`: 던질 수 있는 호출을 값으로 받는다. 스텁은 던지지 않고 빈 요소를 내므로 「던지지 않았다」 도 assertion 으로 견줄 수 있다.
 * - `sectionText`·`leadText`·`linksBeforeFirstH2`: 처리방침 화면의 절 글과 첫머리를 읽는다(TC-013).
 */

/** Next 의 not-found 오류 digest 머리다. 응답 상태 404 로 바뀌는 오류다. */
const NOT_FOUND_DIGEST = "NEXT_HTTP_ERROR_FALLBACK;404";

export type Outcome<T> = { kind: "returned"; value: T } | { kind: "notFound" } | { kind: "threw"; message: string };

/** 호출 결과를 「값을 냈다」·「404 오류를 던졌다」·「다른 오류를 던졌다」 셋 중 하나로 접는다. */
export async function outcomeOf<T>(call: () => Promise<T> | T): Promise<Outcome<T>> {
  try {
    return { kind: "returned", value: await call() };
  } catch (error) {
    const digest = typeof error === "object" && error !== null ? (error as { digest?: unknown }).digest : undefined;
    if (typeof digest === "string" && digest.startsWith(NOT_FOUND_DIGEST)) return { kind: "notFound" };
    return { kind: "threw", message: error instanceof Error ? error.message : String(error) };
  }
}

/** 값 호출이 낸 것을 요약 글로 바꾼다. 단언 메시지에 쓴다. */
export function outcomeLabel(outcome: Outcome<unknown>): string {
  return outcome.kind === "threw" ? `threw: ${outcome.message}` : outcome.kind;
}

const HEADING_LEVEL: Readonly<Record<string, number>> = { H1: 1, H2: 2, H3: 3 };

/** 글 안의 제목(`h2`·`h3`) 요소를 문서 순서로 모은다. */
function headingsOf(doc: Document): Element[] {
  return [...doc.querySelectorAll("h2, h3")];
}

/**
 * 글이 `re` 에 맞는 첫 제목부터 같은 수준 이상의 다음 제목 앞까지의 글이다.
 * 맞는 제목이 없으면 null 이다. 공백은 접는다.
 */
export function sectionText(doc: Document, re: RegExp): string | null {
  const headings = headingsOf(doc);
  const start = headings.find((heading) => re.test(heading.textContent ?? ""));
  if (start === undefined) return null;
  const level = HEADING_LEVEL[start.tagName] ?? 2;
  const next = headings.find(
    (heading) => (start.compareDocumentPosition(heading) & 4) !== 0 && (HEADING_LEVEL[heading.tagName] ?? 2) <= level,
  );
  const range = doc.createRange();
  range.setStartBefore(start);
  if (next === undefined) range.setEndAfter(doc.body.lastChild ?? start);
  else range.setEndBefore(next);
  return range.toString().replace(/\s+/g, " ").trim();
}

/** 첫 `h2` 앞의 본문 글(첫머리)이다. `h2` 가 없으면 null 이다. 공백은 접는다. */
export function leadText(doc: Document): string | null {
  const first = doc.querySelector("h2");
  const main = doc.querySelector("main");
  if (first === null || main === null) return null;
  const range = doc.createRange();
  range.setStartBefore(main.firstChild ?? first);
  range.setEndBefore(first);
  return range.toString().replace(/\s+/g, " ").trim();
}

/** 첫 `h2` 앞(첫머리)에 있는 링크의 `href` 목록이다. `h2` 가 없으면 빈 배열이다. */
export function linksBeforeFirstH2(doc: Document): string[] {
  const first = doc.querySelector("h2");
  if (first === null) return [];
  return [...doc.querySelectorAll("a[href]")]
    .filter((link) => (link.compareDocumentPosition(first) & 4) !== 0)
    .map((link) => link.getAttribute("href") ?? "");
}

/** `text` 안에서 `needle` 이 나온 횟수다. */
export function countOf(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

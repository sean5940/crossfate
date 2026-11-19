/**
 * 처리방침 화면의 절 글과 첫머리를 읽는 도우미다(TC-015·016). `renderHtml`(`html.ts`)이 만든 문서를 받는다.
 * node 시험에서 부른다.
 *
 * - `sectionText`: 글이 `re` 에 맞는 첫 제목(`h2`·`h3`)부터 같은 수준 이상의 다음 제목 앞까지의 글이다.
 * - `leadText`: 첫 `h2` 앞의 본문 글(첫머리)이다.
 * - `linksBeforeFirstH2`: 첫 `h2` 앞(첫머리)에 있는 링크의 `href` 목록이다.
 * - `countOf`: 글 안에서 낱말이 나온 횟수다.
 */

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

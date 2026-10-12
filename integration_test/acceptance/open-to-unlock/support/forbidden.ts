/**
 * 열람 전 화면과 응답에 나오면 안 되는 리포트 본문 문장의 목록과, 그 문장이 새는지 찾는 도우미다.
 *
 * 금지 목록은 섹션 본문의 문장만 담는다. 섹션 제목과 리포트 제목은 열기 전에도 보이는 글이라 뺀다.
 * 짧은 문장은 우연히 겹칠 수 있어서 10자 이상만 남긴다.
 *
 * 화면에 그려진 문장은 원문과 문자열이 달라진다. HTML 은 `"`·`&`·`'` 를 엔티티로 바꾸고 JSON 은 `"` 앞에 역슬래시를 붙인다.
 * 그래서 `leakedFragments` 는 원문과 HTML 에서 뽑은 텍스트 둘을 모두 뒤지고, 조각 원문과 JSON 이스케이프 꼴을 모두 찾는다.
 * 시험은 `expect(leakedFragments(html)).toEqual([])` 꼴로 쓴다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { JSDOM } from "jsdom";

import type { ReportContent } from "@/server/open-step/report-content-source";

import { allFixtureReports } from "./fixtures";

const MIN_FRAGMENT_LENGTH = 10;

/** `.`·`!`·`?` 뒤 공백이나 줄바꿈으로 본문을 나눈 문장들이다. 10자 거르기 전 모습이다. */
export function splitSentences(body: string): string[] {
  return body.split(/(?<=[.!?])\s+/);
}

/** 섹션 본문의 문장 가운데 10자 이상인 것만 중복 없이 모은다. 제목은 넣지 않는다. */
export function buildForbiddenSentences(reports: readonly ReportContent[]): string[] {
  const sentences = reports.flatMap((report) => report.sections.flatMap((section) => splitSentences(section.body)));
  return [...new Set(sentences.filter((sentence) => sentence.length >= MIN_FRAGMENT_LENGTH))];
}

/** 가짜 리포트 여섯 개로 만든 금지 목록이다. */
export const FORBIDDEN_SENTENCES: readonly string[] = buildForbiddenSentences(allFixtureReports());

/** HTML 을 읽어 태그를 빼고 엔티티를 푼 텍스트를 돌려준다. */
export function htmlToText(html: string): string {
  const dom = new JSDOM(html);
  const text = dom.window.document.documentElement.textContent ?? "";
  dom.window.close();
  return text;
}

/** JSON 문자열 안에서 쓰는 꼴이다. 따옴표 앞에 역슬래시가 붙는다. */
function jsonEscaped(fragment: string): string {
  return JSON.stringify(fragment).slice(1, -1);
}

/** `haystack` 에서 찾아낸 금지 조각들이다. 새는 것이 없으면 빈 배열이다. */
export function leakedFragments(haystack: string, forbidden: readonly string[] = FORBIDDEN_SENTENCES): string[] {
  const texts = [haystack, htmlToText(haystack)];
  return forbidden.filter((fragment) => {
    const forms = [fragment, jsonEscaped(fragment)];
    return texts.some((text) => forms.some((form) => text.includes(form)));
  });
}

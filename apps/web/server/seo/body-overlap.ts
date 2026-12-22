/**
 * 두 페이지의 본문에 같은 문단이 있는지 보는 순수 판정이다 (ADR-0076 2.9·6절).
 * 지금은 스텁이라 문단을 뽑지 않는다.
 */

/** 견줄 본문 영역의 바깥 요소에 단다. */
export const BODY_DOM_ATTR = "data-cf-body";

/** 본문 영역 안에서 견주지 않을 틀 문구 요소에 단다. */
export const TEMPLATE_DOM_ATTR = "data-cf-template";

export const BODY_PARAGRAPH_TAGS: readonly ["p", "li", "dd", "blockquote", "td"] = ["p", "li", "dd", "blockquote", "td"];

/** 태그를 떼고 엔티티를 풀고 공백을 한 칸으로 줄인다. 그 밖의 글자는 그대로 둔다. */
export function normalizeParagraphText(raw: string): string {
  return raw;
}

/** 본문 영역 안에서 틀 문구 조상이 없는 문단을 문서 순서로 낸다. 본문 영역이 없으면 던진다. */
export function bodyParagraphsOf(html: string): readonly string[] {
  void html;
  return [];
}

export interface BodyPage {
  locale: "ko" | "en";
  url: string;
  paragraphs: readonly string[];
}

export interface ParagraphOverlap {
  locale: "ko" | "en";
  /** 입력 순서에서 앞선 페이지의 주소 */
  a: string;
  b: string;
  text: string;
}

/** 같은 언어의 두 페이지마다 같은 문단을 낸다. 한 페이지 안의 반복은 내지 않는다. */
export function paragraphOverlaps(pages: readonly BodyPage[]): readonly ParagraphOverlap[] {
  void pages;
  return [];
}

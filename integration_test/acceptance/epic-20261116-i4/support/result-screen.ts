/**
 * 결과 화면 렌더와 읽기 도움이다(TC-001 (라)·(마)). 결과를 만든 브라우저 문맥으로 `resultPageElement` 를 렌더한다.
 * 만든 브라우저는 요청 Cookie 대역(`setFixtureCookieHeader`)에 `creatorCookieHeader([id])` 를 넣어 만든다.
 * 시험 파일은 머리의 `vi.mock` 여섯 줄(`server-only`·`@/lib/db`·구매 저장소·`next/headers`·`next/navigation`·`next/cache`)을 먼저 걸어야 한다.
 * 이 모듈 안에서는 단언하지 않는다.
 */

import { JSDOM } from "jsdom";

import { SHARED_SENTENCES_KEY_REG, type Locale } from "./heads";

const SENTENCE_KEY = "ux.result_expectation_gap.02.section_sentence";
const SECTION_BODY_KEY = "ux.result_expectation_gap.02.section_body";

export interface ScreenSentence {
  text: string;
  /** 이 문장이 든 구획 본문의 구획 id 다. 못 찾으면 null 이다. */
  sectionId: string | null;
  /** `shared_sentences` 묶음 안의 문장인지다. */
  inShared: boolean;
}

export interface SharedBlock {
  className: string;
  /** 묶음 요소의 자식 글자 노드(공백 제외) 글이다. 모양 없는 묶음이면 빈 문자열이다. */
  directText: string;
  /** 묶음 안 `section_sentence` 글(문서 순서)이다. */
  texts: string[];
}

export interface ResultScreen {
  sentences: ScreenSentence[];
  sharedBlocks: SharedBlock[];
}

/** 결과 한 건의 화면 HTML 을 낸다. 결과를 만든 브라우저 문맥이다. */
export async function renderResultHtml(resultId: string, locale: Locale): Promise<string> {
  const { setFixtureCookieHeader } = await import("@/test-support/epic-20261104/fixtures");
  const { creatorCookieHeader } = await import("@/server/result-view/creator-check");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다(open-to-unlock web-modules).
  const { ReactDOMServer } = await import("../../open-to-unlock/support/web-modules");
  setFixtureCookieHeader(await creatorCookieHeader([resultId]));
  const stream = await ReactDOMServer.renderToReadableStream(await resultPageElement(locale, resultId));
  await stream.allReady;
  return new Response(stream).text();
}

/**
 * 렌더 HTML 에서 `section_sentence` 줄과 `shared_sentences` 묶음을 읽는다.
 * 구획 본문 id 는 `<useId 접두>-<구획 id>` 꼴이라 알려 준 구획 id 로 끝나는 것을 찾는다.
 */
export function readResultScreen(html: string, sectionIds: readonly string[]): ResultScreen {
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const sentences: ScreenSentence[] = Array.from(document.querySelectorAll(`[data-ux-key="${SENTENCE_KEY}"]`)).map((element) => {
      const body = element.closest(`[data-ux-key="${SECTION_BODY_KEY}"]`);
      const bodyId = body?.getAttribute("id") ?? "";
      return {
        text: (element.textContent ?? "").trim(),
        sectionId: sectionIds.find((id) => bodyId.endsWith(`-${id}`)) ?? null,
        inShared: element.closest(`[data-ux-key="${SHARED_SENTENCES_KEY_REG}"]`) !== null,
      };
    });
    const sharedBlocks: SharedBlock[] = Array.from(document.querySelectorAll(`[data-ux-key="${SHARED_SENTENCES_KEY_REG}"]`)).map((element) => ({
      className: element.getAttribute("class") ?? "",
      directText: Array.from(element.childNodes)
        .filter((node) => node.nodeType === 3 && (node.textContent ?? "").trim() !== "")
        .map((node) => (node.textContent ?? "").trim())
        .join(" "),
      texts: Array.from(element.querySelectorAll(`[data-ux-key="${SENTENCE_KEY}"]`)).map((sentence) => (sentence.textContent ?? "").trim()),
    }));
    return { sentences, sharedBlocks };
  } finally {
    window.close();
  }
}

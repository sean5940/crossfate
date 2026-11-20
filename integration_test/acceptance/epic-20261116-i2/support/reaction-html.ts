/**
 * 결과를 만든 브라우저(C)로 결과 페이지를 서버 렌더해 반응 항목마다 글·눌림·저장됨 표시를 읽는 도움이다(TC-002).
 * `observeSubtypeScreen` 은 눌림 상태를 내지 않아 같은 렌더를 이 모듈이 따로 읽는다. 이 모듈 안에서는 단언하지 않는다.
 * 부르는 시험이 `server-only`·`next/*`·`@/lib/db` 를 vi.mock 으로 바꾸고 `OWNER_SECRET` 을 세워야 한다.
 */

import { createRequire } from "node:module";

interface HtmlDom {
  window: { document: Document; close(): void };
}

export interface ReactionItemView {
  text: string;
  yesPressed: boolean;
  noPressed: boolean;
  savedMarks: number;
}

const KEY = {
  item: "ux.result_expectation_gap.03.reaction_item",
  text: "ux.result_expectation_gap.03.reaction_text",
  yes: "ux.result_expectation_gap.03.reaction_yes",
  no: "ux.result_expectation_gap.03.reaction_no",
  saved: "ux.result_expectation_gap.03.reaction_saved",
};

export async function readReactionItems(input: { resultId: string; locale: "ko" | "en"; creator: boolean }): Promise<ReactionItemView[]> {
  const { setFixtureCookieHeader } = await import("@/test-support/epic-20261104/fixtures");
  const { creatorCookieHeader } = await import("@/server/result-view/creator-check");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다(open-to-unlock web-modules).
  const { ReactDOMServer } = await import("../../open-to-unlock/support/web-modules");

  setFixtureCookieHeader(input.creator ? await creatorCookieHeader([input.resultId]) : "");
  const stream = await ReactDOMServer.renderToReadableStream(await resultPageElement(input.locale, input.resultId));
  await stream.allReady;
  const html = await new Response(stream).text();

  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => HtmlDom };
  const { window } = new JSDOM(html);
  try {
    const byKey = (root: ParentNode, key: string) => Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
    return byKey(window.document, KEY.item).map((item) => ({
      text: (byKey(item, KEY.text)[0]?.textContent ?? "").trim(),
      yesPressed: byKey(item, KEY.yes)[0]?.getAttribute("aria-pressed") === "true",
      noPressed: byKey(item, KEY.no)[0]?.getAttribute("aria-pressed") === "true",
      savedMarks: byKey(item, KEY.saved).length,
    }));
  } finally {
    window.close();
  }
}

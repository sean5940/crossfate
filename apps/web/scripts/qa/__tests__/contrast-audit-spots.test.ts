// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { countSpotHitsInPage, PREVIEW_CARD_SPOT, RESULT_SHARE_SPOT } from "../contrast-audit";

const empty = { passes: [], violations: [], incomplete: [] };

beforeEach(() => {
  document.body.innerHTML = `
    <section data-ux-key="ux.epic_20261104.03.next_actions">
      <a id="match">궁합 보러 가기</a>
      <div><button id="share"> 공유 </button><button id="copy">링크 복사</button></div>
    </section>
    <div data-ux-key="ux.epic_20261104.04.preview_card">
      <h2 id="preview-title">미리보기</h2>
      <p id="preview-desc">설명</p>
    </div>
    <p id="outside">바깥 글</p>`;
});

describe("짚은 자리 노드 세기", () => {
  it("글이 「공유」 인 버튼만 공유 자리로 보고 다른 버튼의 노드는 세지 않는다", () => {
    const hits = countSpotHitsInPage({
      selector: RESULT_SHARE_SPOT.selector,
      text: RESULT_SHARE_SPOT.text ?? null,
      groups: { passes: ["#copy"], violations: ["#share"], incomplete: [] },
    });

    expect(hits).toEqual({ found: 1, passes: 0, violations: 1, incomplete: 0 });
  });

  it("미리보기 카드 안 글의 노드를 묶음별로 세고 카드 밖 노드는 세지 않는다", () => {
    const hits = countSpotHitsInPage({
      selector: PREVIEW_CARD_SPOT.selector,
      text: null,
      groups: { passes: ["#preview-title", "#outside"], violations: [], incomplete: ["#preview-desc"] },
    });

    expect(hits).toEqual({ found: 1, passes: 1, violations: 0, incomplete: 1 });
  });

  it("자리 요소가 화면에 없으면 찾은 수가 0이다", () => {
    document.body.innerHTML = "<main></main>";

    expect(countSpotHitsInPage({ selector: PREVIEW_CARD_SPOT.selector, text: null, groups: empty })).toEqual({
      found: 0,
      passes: 0,
      violations: 0,
      incomplete: 0,
    });
  });

  it("함수 소스만 떼어 바깥 변수 없이 돌려도 같은 수를 낸다(page.evaluate 는 소스만 브라우저로 보낸다)", () => {
    const detached = new Function("document", `return (${countSpotHitsInPage.toString()});`)(document) as typeof countSpotHitsInPage;

    expect(
      detached({
        selector: PREVIEW_CARD_SPOT.selector,
        text: null,
        groups: { passes: ["#preview-title"], violations: [], incomplete: ["#preview-desc"] },
      }),
    ).toEqual({ found: 1, passes: 1, violations: 0, incomplete: 1 });
  });

  it("문서에서 풀 수 없는 선택자는 건너뛴다", () => {
    const hits = countSpotHitsInPage({
      selector: PREVIEW_CARD_SPOT.selector,
      text: null,
      groups: { passes: ["#preview-title", "[[broken"], violations: [], incomplete: [] },
    });

    expect(hits.passes).toBe(1);
  });
});

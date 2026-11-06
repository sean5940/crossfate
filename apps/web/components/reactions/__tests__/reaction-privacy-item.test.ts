import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ReactionPrivacyItem } from "@/components/reactions/ReactionPrivacyItem";
import { getReactionPrivacyMessages, REACTION_PRIVACY_MESSAGES } from "@/components/reactions/privacy-messages";

const KEY_PREFIX = "ux.result_expectation_gap.04.reaction_privacy";
const KEY_SUFFIXES = ["_item", "_heading", "_fields", "_purpose", "_retention"];

function render(clauseNumberPrefix?: string): string {
  return renderToStaticMarkup(
    createElement(ReactionPrivacyItem, { messages: getReactionPrivacyMessages("ko"), clauseNumberPrefix }),
  );
}

function headingText(html: string): string {
  const match = /<h2[^>]*>(.*?)<\/h2>/.exec(html);
  // 인접한 글 노드 사이에 서버 렌더가 넣는 구분 주석은 화면 글자가 아니다
  return (match?.[1] ?? "").replaceAll("<!-- -->", "");
}

describe("결과 반응 기록 항목", () => {
  it("항목을 그리면 제목과 문단 셋의 Key 가 하나씩 나온다", () => {
    const html = render();

    for (const suffix of KEY_SUFFIXES) {
      expect(html.split(`data-ux-key="${KEY_PREFIX}${suffix}"`).length - 1, suffix).toBe(1);
    }
  });

  it("조항 번호 머리 없이 그리면 제목 글만 나온다", () => {
    expect(headingText(render())).toBe("결과 반응 기록");
  });

  it("조항 번호 머리 5. 를 주고 그리면 제목 앞에 5. 이 붙는다", () => {
    expect(headingText(render("5. "))).toBe("5. 결과 반응 기록");
  });
});

describe("처리방침 항목 문구 고르기", () => {
  it("한국어와 영어는 각자의 문구를 준다", () => {
    expect(getReactionPrivacyMessages("ko")).toBe(REACTION_PRIVACY_MESSAGES.ko);
    expect(getReactionPrivacyMessages("en")).toBe(REACTION_PRIVACY_MESSAGES.en);
    expect(getReactionPrivacyMessages("ko")).not.toEqual(getReactionPrivacyMessages("en"));
  });

  it("문구가 없는 언어를 주면 영어 문구를 준다", () => {
    expect(getReactionPrivacyMessages("ja")).toBe(REACTION_PRIVACY_MESSAGES.en);
  });
});

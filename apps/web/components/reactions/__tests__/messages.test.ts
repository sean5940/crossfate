import { describe, expect, it } from "vitest";

import { getReactionMessages, REACTION_MESSAGES_EN, REACTION_MESSAGES_KO } from "../messages";

// 기대값은 UXDR-0016 2절(ko)과 UX-result-expectation-gap-03 3절(en)의 글자를 그대로 적은 것이다. 구현 쪽 값을 가져다 쓰지 않는다.
describe("반응 문구", () => {
  it("한국어 문구 여덟 값이 승인된 글자와 같다", () => {
    expect(REACTION_MESSAGES_KO).toEqual({
      heading: "이 특징이 나와 맞나요?",
      yes: "맞다",
      no: "아니다",
      saved: "저장됨",
      clearHint: "같은 답을 다시 누르면 저장한 답을 지워요",
      processing: "처리하는 중…",
      errorServer: "처리하지 못했어요. 다시 눌러 주세요.",
      errorOffline: "인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.",
    });
  });

  it("영어 문구 여덟 값이 승인된 글자와 같다", () => {
    expect(REACTION_MESSAGES_EN).toEqual({
      heading: "Does this sound like you?",
      yes: "That's me",
      no: "Not me",
      saved: "Saved",
      clearHint: "Tap the same answer again to remove it",
      processing: "Processing…",
      errorServer: "We couldn't process that. Please tap again.",
      errorOffline: "You're offline, so we couldn't process that. Check your connection and tap again.",
    });
  });

  it("한국어와 영어 로캘은 각자의 문구를 돌려준다", () => {
    expect(getReactionMessages("ko")).toBe(REACTION_MESSAGES_KO);
    expect(getReactionMessages("en")).toBe(REACTION_MESSAGES_EN);
  });

  it("한국어와 영어 밖의 로캘은 한국어 문구를 돌려준다", () => {
    expect(getReactionMessages("ja")).toBe(REACTION_MESSAGES_KO);
  });
});

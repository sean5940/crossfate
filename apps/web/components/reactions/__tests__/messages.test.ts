import { describe, expect, it } from "vitest";

import dictionary from "@/i18n/result-reaction.json";

import { getReactionMessages, REACTION_MESSAGES_EN, REACTION_MESSAGES_KO } from "../messages";

// 기대값은 UXDR-0016 2절(ko)과 UX-result-expectation-gap-03 3절(en)의 글자를 그대로 적은 것이다.
// 예외로 epic-20261104 가 해요체·83건 판으로 고친 ko 여섯 값(A17·E8)은 문구 사전에서 가져온다. 그 글자는 인수 시험(TC-030·031)이 지킨다.
describe("반응 문구", () => {
  it("한국어 문구 여덟 값이 승인된 글자와 같다", () => {
    expect(REACTION_MESSAGES_KO).toEqual({
      heading: "이 특징이 나와 맞나요?",
      yes: dictionary.ko.yes,
      no: dictionary.ko.no,
      saved: dictionary.ko.saved,
      clearHint: "같은 답을 다시 누르면 저장한 답을 지워요",
      processing: dictionary.ko.processing,
      errorServer: dictionary.ko.errorServer,
      errorOffline: dictionary.ko.errorOffline,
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

  it("번역이 없는 로캘은 영어 문구를 돌려준다", () => {
    expect(getReactionMessages("id" as never)).toBe(REACTION_MESSAGES_EN);
  });
});

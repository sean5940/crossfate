/**
 * 결과 화면 새 문구가 ko·en 에서 정해진 값인지 본다.
 * 사전에 없는 입력은 한국어로 돌아간다.
 */

import { describe, expect, it } from "vitest";

import { getResultLayoutMessages, getResultLayoutMessagesForParam, RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";

describe("결과 화면 문구", () => {
  it("로캘이 ko 이면 한국어 문구 네 개가 나온다", () => {
    expect(getResultLayoutMessages("ko")).toEqual({
      fortuneSummaryTitle: "올해의 운세",
      personalityTitle: "성격 설명",
      loading: "결과를 불러오고 있어요",
      birthTimeNotice: "출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.",
    });
  });

  it("로캘이 en 이면 영어 문구 네 개가 나온다", () => {
    expect(getResultLayoutMessages("en")).toEqual({
      fortuneSummaryTitle: "Your year ahead",
      personalityTitle: "Personality",
      loading: "Loading your result",
      birthTimeNotice: "You left out your birth time, so readings that depend on the hour are not included.",
    });
  });

  it("사전에 없는 로캘 ja 이면 한국어 문구가 나온다", () => {
    expect(getResultLayoutMessages("ja")).toBe(RESULT_LAYOUT_MESSAGES_KO);
  });

  it("로캘 자리에 Object.prototype 키 toString 이 오면 사전이 새지 않고 한국어 문구가 나온다", () => {
    expect(getResultLayoutMessagesForParam("toString")).toBe(RESULT_LAYOUT_MESSAGES_KO);
  });

  it("useParams 값이 undefined 이거나 배열이면 던지지 않고 한국어 문구가 나온다", () => {
    expect([getResultLayoutMessagesForParam(undefined), getResultLayoutMessagesForParam(["en"])]).toEqual([
      RESULT_LAYOUT_MESSAGES_KO,
      RESULT_LAYOUT_MESSAGES_KO,
    ]);
  });
});

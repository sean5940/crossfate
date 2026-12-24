/**
 * 결과 화면 새 문구가 ko·en 에서 정해진 값인지 본다.
 * 번역이 없는 로캘은 영어로 돌아가고 로캘을 모르면 한국어다.
 */

import { describe, expect, it } from "vitest";

import { getResultLayoutMessages, getResultLayoutMessagesForParam, RESULT_LAYOUT_MESSAGES_EN, RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import resultLayoutDictionary from "@/i18n/result-layout.json";

describe("결과 화면 문구", () => {
  // 출생 시각 안내는 epic-20261104 가 83건 판(E1)으로 고쳐 문구 사전 값과 견준다. 그 글자는 인수 시험이 지킨다.
  it("로캘이 ko 이면 한국어 문구 네 개가 나온다", () => {
    expect(getResultLayoutMessages("ko")).toEqual({
      fortuneSummaryTitle: "올해의 운세",
      personalityTitle: "성격 설명",
      loading: "결과를 불러오고 있어요",
      birthTimeNotice: resultLayoutDictionary.ko.birthTimeNotice,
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

  it("번역이 없는 로캘 id 이면 영어 문구가 나온다", () => {
    expect(getResultLayoutMessages("id" as never)).toBe(RESULT_LAYOUT_MESSAGES_EN);
  });

  it("로캘 자리에 Object.prototype 키 toString 이 오면 사전이 새지 않고 영어 문구가 나온다", () => {
    expect(getResultLayoutMessagesForParam("toString")).toBe(RESULT_LAYOUT_MESSAGES_EN);
  });

  it("useParams 값이 undefined 이거나 배열이면 던지지 않고 한국어 문구가 나온다", () => {
    expect([getResultLayoutMessagesForParam(undefined), getResultLayoutMessagesForParam(["en"])]).toEqual([
      RESULT_LAYOUT_MESSAGES_KO,
      RESULT_LAYOUT_MESSAGES_KO,
    ]);
  });
});

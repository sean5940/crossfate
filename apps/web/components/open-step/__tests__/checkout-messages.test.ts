import { describe, expect, it } from "vitest";

import {
  getOpenStepCheckoutMessages,
  getOpenStepContractMessages,
  OPEN_STEP_CHECKOUT_MESSAGES_KO,
  OPEN_STEP_CONTRACT_MESSAGES_KO,
  OPEN_STEP_RETIRED_PHRASES_KO,
} from "../checkout-messages";

describe("결제·계약 내용 화면 문구", () => {
  // 칸이 하나라도 비면 화면에 빈 안내 띠나 이름 없는 버튼이 나오는데도 문구 검사는 통과한다.
  it("한국어 문구는 결제 화면 다섯 칸과 계약 내용 화면 두 칸 모두 글자가 있다", () => {
    const entries = [...Object.entries(OPEN_STEP_CHECKOUT_MESSAGES_KO), ...Object.entries(OPEN_STEP_CONTRACT_MESSAGES_KO)];

    expect(entries).toHaveLength(7);
    for (const [name, text] of entries) {
      expect(text.trim(), name).not.toBe("");
    }
  });

  // 켜지 않은 로캘 코드가 와도 빈 문구를 내면 안 된다. 한국어 문구로 돌아서는지 본다.
  it("켜지 않은 로캘 코드에는 결제 화면과 계약 내용 화면 모두 한국어 문구를 돌려준다", () => {
    expect(getOpenStepCheckoutMessages("xx")).toEqual(OPEN_STEP_CHECKOUT_MESSAGES_KO);
    expect(getOpenStepContractMessages("xx")).toEqual(OPEN_STEP_CONTRACT_MESSAGES_KO);
  });

  // 객체의 기본 속성 이름(toString 등)이 로캘 코드로 들어와도 문구 대신 함수가 나오면 안 된다.
  it("객체 기본 속성 이름이 로캘 코드로 와도 한국어 문구를 돌려준다", () => {
    expect(getOpenStepCheckoutMessages("toString")).toEqual(OPEN_STEP_CHECKOUT_MESSAGES_KO);
    expect(getOpenStepContractMessages("constructor")).toEqual(OPEN_STEP_CONTRACT_MESSAGES_KO);
  });

  // 옛 문구가 새 문구에 섞여 들어오면 결제 화면 문구 검사(AC-034)가 배포 전에 깨지므로 단위에서 먼저 잡는다.
  it("일곱 칸 어디에도 결제 화면에서 없애기로 한 옛 문구 셋이 들어 있지 않다", () => {
    const all = [...Object.values(OPEN_STEP_CHECKOUT_MESSAGES_KO), ...Object.values(OPEN_STEP_CONTRACT_MESSAGES_KO)];

    for (const phrase of OPEN_STEP_RETIRED_PHRASES_KO) {
      for (const text of all) {
        expect(text).not.toContain(phrase);
      }
    }
  });

  // 위 부정 단언이 빈 목록이나 어긋난 문자열로 항상 통과하지 않게, 옛 문구 목록이 셋이고 글자가 있는지 짝으로 본다.
  it("없애기로 한 옛 문구는 셋이고 모두 글자가 있다", () => {
    expect(OPEN_STEP_RETIRED_PHRASES_KO).toHaveLength(3);
    for (const phrase of OPEN_STEP_RETIRED_PHRASES_KO) {
      expect(phrase.trim()).not.toBe("");
    }
  });
});

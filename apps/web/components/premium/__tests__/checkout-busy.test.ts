/**
 * 결제 버튼 아래 진행 표시 문구를 고르는 판정을 확인한다.
 *
 * 결제창이 열린 상태(`windowOpen`)는 화면 시험용 `initialPhase` 로 만들 수 없어서 판정을 함수로 뽑아 여기서 직접 본다.
 */

import { describe, expect, it } from "vitest";

import { checkoutBusyMessage } from "../checkout-busy";

const t = { pending: "여는 중", paying: "결제를 확인하고 있어요" };

describe("결제 진행 표시 문구", () => {
  it("처리 중도 결제창이 열린 것도 아니면 문구가 없다", () => {
    expect(checkoutBusyMessage({ pending: false, windowOpen: false }, t)).toBeNull();
  });

  it("서버가 처리 중이면 처리 중 문구를 돌려준다", () => {
    expect(checkoutBusyMessage({ pending: true, windowOpen: false }, t)).toBe(t.pending);
  });

  it("결제창이 열려 있으면 결제 확인 문구를 돌려준다", () => {
    expect(checkoutBusyMessage({ pending: false, windowOpen: true }, t)).toBe(t.paying);
  });

  it("서버 처리 중이면서 결제창도 열려 있으면 처리 중 문구가 먼저다", () => {
    expect(checkoutBusyMessage({ pending: true, windowOpen: true }, t)).toBe(t.pending);
  });
});

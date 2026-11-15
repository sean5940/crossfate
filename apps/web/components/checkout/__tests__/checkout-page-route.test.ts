/**
 * 결제 주소를 연 사람이 어디로 가는지 정하는 순서를 본다.
 * 이미 산 사람은 판매가 닫힌 언어 판이나 EU·영국 접속에서도 자기 리포트로 가야 한다(UXDR-0020).
 * 판매 불가 판정을 먼저 보던 때는 산 사람이 404 나 결제 불가 안내를 받았다.
 * 판매 제안은 운영과 같은 `resolveSaleOffer` 에 접속 조건을 넣어 만든다.
 */
import { describe, expect, it, vi } from "vitest";

import { resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";

import { checkoutRoute } from "../checkout-page";

// 결제 화면 모듈이 서버 전용 모듈을 불러 시험에서 import 만 풀어 준다. 판정 함수는 이 모듈을 부르지 않는다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

/** 판매 스위치가 꺼진 영어 판. */
const localeClosed = resolveSaleOffer(saleContextFor({ country: "US", locale: "en", salesOpen: false }), "luck-deep");
/** 판매 스위치가 켜진 상태의 독일 접속. */
const euUk = resolveSaleOffer(saleContextFor({ country: "DE", locale: "en", salesOpen: true }), "match-deep");
/** 한국 접속 한국어 판. */
const domestic = resolveSaleOffer(saleContextFor({ country: "KR", locale: "ko", salesOpen: true }), "luck-deep");

describe("결제 주소를 연 사람이 가는 곳", () => {
  it("사지 않은 사람이 판매가 닫힌 언어 판에서 열면 404 로 간다", () => {
    expect(checkoutRoute("unchanged", localeClosed, null).kind).toBe("not_found");
  });

  it("사지 않은 사람이 EU·영국에서 열면 결제 불가 안내로 간다", () => {
    expect(checkoutRoute("unchanged", euUk, null).kind).toBe("unavailable");
  });

  it("사지 않은 사람이 한국에서 열면 결제 화면을 그린다", () => {
    expect(checkoutRoute("unchanged", domestic, null)).toEqual({ kind: "sell", offer: domestic });
  });

  it("리포트를 연 사람이 판매가 닫힌 언어 판에서 열면 자기 리포트로 간다", () => {
    expect(checkoutRoute("opened", localeClosed, null).kind).toBe("purchased");
  });

  it("사고 아직 열지 않은 사람이 EU·영국에서 열면 자기 리포트로 간다", () => {
    expect(checkoutRoute("pre_open", euUk, null).kind).toBe("purchased");
  });

  // 개발용 결제는 결제 확인 없는 무료 기간 기록을 남겨 리포트 갈래가 `unchanged` 로 남는다.
  // 결과·궁합 화면은 그 기록으로 본문을 여니 결제 화면도 그 화면으로 보내야 결제하기 뒤에 결제 화면에 갇히지 않는다(S5 smoke).
  it("무료 기간 기록이 있는 사람이 열면 자기 리포트로 간다", () => {
    expect(checkoutRoute("unchanged", domestic, { settled: false }).kind).toBe("purchased");
    expect(checkoutRoute("unchanged", localeClosed, { settled: false }).kind).toBe("purchased");
    expect(checkoutRoute("unchanged", euUk, { settled: false }).kind).toBe("purchased");
  });

  it("결제가 확인된 구매가 리포트 원천 없이 unchanged 면 결제 화면을 그대로 그린다", () => {
    expect(checkoutRoute("unchanged", domestic, { settled: true })).toEqual({ kind: "sell", offer: domestic });
    expect(checkoutRoute("unchanged", domestic, null)).toEqual({ kind: "sell", offer: domestic });
  });
});

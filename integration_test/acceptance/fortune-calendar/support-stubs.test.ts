// @vitest-environment node
/**
 * 호출을 세는 결제 요청 스텁, 새 결과 id 와 쿠키를 내는 결과 생성기 대역, 외부 호출을 막고 세는 fetch 감시가 서는지 확인한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { JoinBirthInput } from "@/server/groups/result-creator";

import { ownerCookieValue } from "../open-to-unlock/support/sessions";
import { blockFetch, countingRequester, creatorDouble } from "./support/stubs";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(() => vi.unstubAllGlobals());

const birth = {} as JoinBirthInput;

describe("env: 결제 요청 스텁", () => {
  it("env: 결제 요청을 두 번 보내면 주문 id 와 금액이 보낸 차례대로 남는다", async () => {
    const { requester, calls } = countingRequester();

    await requester.requestSinglePayment({ orderId: "o-1", amount: 1000, orderName: "이번 주 상세", returnPath: "/ko/match/m-fc-x" });
    await requester.requestSinglePayment({ orderId: "o-2", amount: 1000, orderName: "올해 상세", returnPath: "/ko/result/r-x" });

    expect(calls.map((call) => [call.orderId, call.amount])).toEqual([
      ["o-1", 1000],
      ["o-2", 1000],
    ]);
  });

  it("env: 결제 요청 스텁은 단건 결제 요청 메서드 하나만 갖는다", () => {
    const { requester } = countingRequester();

    expect(Object.keys(requester)).toEqual(["requestSinglePayment"]);
  });

  it("env: 결제 요청의 응답은 보낸 주문 id 를 결제 아이디로 돌려준다", async () => {
    const { requester } = countingRequester();

    const checkout = await requester.requestSinglePayment({ orderId: "o-7", amount: 1000, orderName: "이번 주 상세", returnPath: "/x" });

    expect(checkout.paymentId).toBe("o-7");
    expect(checkout.orderId).toBe("o-7");
  });
});

describe("env: 결과 생성기 대역", () => {
  it("env: 결과를 두 번 만들면 서로 다른 새 결과 id 가 나온다", async () => {
    const { creator, creates } = creatorDouble();

    const first = await creator.create(birth, "ko");
    const second = await creator.create(birth, "ko");

    expect(first.resultId).not.toBe(second.resultId);
    expect(creates.map((entry) => entry.resultId)).toEqual([first.resultId, second.resultId]);
  });

  it("env: 만든 결과의 쿠키는 own_<결과 id>=<서명> 꼴이고 서명은 세션 도우미와 같다", async () => {
    const { creator } = creatorDouble();

    const { resultId, setCookie } = await creator.create(birth, "ko");

    expect(setCookie).toBe(`own_${resultId}=${ownerCookieValue(resultId)}`);
  });

  it("env: 결과를 지우면 지운 결과 id 만 남고 만든 기록은 늘지 않는다", async () => {
    const { creator, creates, removes } = creatorDouble();

    await creator.remove("r-b");

    expect(removes).toEqual(["r-b"]);
    expect(creates).toHaveLength(0);
  });
});

describe("env: fetch 감시", () => {
  it("env: 막은 fetch 로 외부 주소를 부르면 거부되고 그 주소가 남는다", async () => {
    const { urls } = blockFetch();

    await expect(fetch("https://api.portone.io/payments/o-1")).rejects.toThrow("밖으로 보내지 않는다");

    expect(urls).toEqual(["https://api.portone.io/payments/o-1"]);
  });
});

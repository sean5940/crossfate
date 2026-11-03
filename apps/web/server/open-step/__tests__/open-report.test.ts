import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { PURCHASE_ID, REFUNDED_AT, purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";
import { systemClock } from "@/server/time";

import { openLocaleOf, openReport } from "../open-report";
import type { ReportAccess } from "../report-access";
import * as content from "../report-content";
import type { MatchPaidItems, ReportContent } from "../report-content";

// 리포트 원천은 이 홀더가 든 리포트를 그대로 돌려준다. 시험마다 beforeEach 에서 본문이 있는 리포트를 채운다.
const source = vi.hoisted(() => ({ report: null as ReportContent | null }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", () => ({
  getReportContentSource: () => ({ report: async () => source.report }),
}));
// 이 시험은 저장소와 접근 판정을 deps 로 넘기므로 아래 두 getter 가 불리면 안 된다.
// 모듈 대체는 두 모듈이 끌어오는 D1 바인딩 모듈을 불러오지 않으려는 것이다.
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => {
    throw new Error("deps 로 저장소를 넘긴 시험에서 getPurchaseStore 가 불렸다");
  },
}));
vi.mock("@/server/open-step/report-access", () => ({
  getReportAccess: () => {
    throw new Error("deps 로 접근 판정을 넘긴 시험에서 getReportAccess 가 불렸다");
  },
}));

type OpenInput = Parameters<typeof openReport>[0];

const INPUT: OpenInput = { product: "luck-deep", subjectId: "subject-1" };
const BODY = "첫 구간 본문에만 들어 있는 문장이다.";
const SECTIONS = [{ title: "0~9세", body: BODY }];

const MATCH_INPUT: OpenInput = { product: "match-deep", subjectId: "match-1" };
const MATCH_ITEMS: MatchPaidItems = {
  score: 66,
  cards: [
    { kind: "strength", text: "서로의 속도를 기다려 줍니다" },
    { kind: "friction", text: "쉬는 방식이 달라 부딪힙니다" },
  ],
  advice: "먼저 말을 꺼내 보세요\n답을 서두르지 마세요",
};

const matchPurchase = () => purchaseRecord({ product: "match-deep", subjectId: MATCH_INPUT.subjectId });

const openRequest = () => new Request("http://localhost/api/open-step/open", { method: "POST" });

function accessFake(canView: ReportAccess["canView"]) {
  return { canView: vi.fn(canView) };
}

beforeEach(() => {
  source.report = { title: "열 해 구간 리포트", sections: SECTIONS };
});

afterEach(() => {
  source.report = null;
  vi.restoreAllMocks();
});

describe("열어보기 입력 검증", () => {
  // 정상 입력이 접근 판정까지 가는 쪽은 아래 "열 수 있는 구매" 시험이 양성 대조다.
  it.each([
    { situation: "요청 본문이 null 이면", input: null },
    { situation: "상품이 luck-deep·match-deep 둘 다 아니면", input: { product: "other", subjectId: "subject-1" } },
    { situation: "subjectId 가 빈 문자열이면", input: { product: "luck-deep", subjectId: "" } },
    { situation: "subjectId 가 문자열이 아니면", input: { product: "luck-deep", subjectId: 7 } },
  ])("$situation 열어보기는 invalid_input 으로 끝나고 접근 판정을 부르지 않는다", async ({ input }) => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);

    const result = await openReport(input as unknown as OpenInput, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "invalid_input" });
    expect(access.canView).not.toHaveBeenCalled();
  });
});

describe("열어보기 접근·구매 판정", () => {
  // 항목을 주는 대체를 걸어 두고 paidItems 가 null 인지 본다. 운세에서 항목을 읽으면 이 값이 결과에 실린다.
  it("열 수 있는 운세 구매를 열면 본문 섹션을 돌려주고 열람 시각을 남기며 궁합 유료 항목은 읽지 않는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const readSections = vi.spyOn(content, "loadReportSections");
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "opened", sections: SECTIONS, paidItems: null });
    expect(store.snapshot(PURCHASE_ID)?.openedAt).toBeInstanceOf(Date);
    expect(access.canView).toHaveBeenCalledTimes(1);
    expect(readSections).toHaveBeenCalledTimes(1);
    expect(readItems).not.toHaveBeenCalled();
  });

  it("접근이 막힌 요청은 구매 기록을 읽지 않고 forbidden 을 돌려준다", async () => {
    const access = accessFake(async () => false);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const readPurchase = vi.spyOn(store, "findBySubject");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "forbidden" });
    expect(readPurchase).not.toHaveBeenCalled();
  });

  // 던진 오류가 그대로 올라가면 호출한 route 가 처리하지 못한 오류로 500 을 내고 오류 응답 꼴이 깨진다.
  it("접근 판정이 던지면 store_failed 를 돌려준다", async () => {
    const access = accessFake(async () => {
      throw new Error("접근 판정 읽기 실패를 흉내 낸 오류");
    });
    const store = createMemoryPurchaseStore([purchaseRecord()]);

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "store_failed" });
  });

  it("구매 기록이 없으면 not_found 를 돌려주고 본문을 읽지 않는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([]);
    const readSections = vi.spyOn(content, "loadReportSections");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "not_found" });
    expect(readSections).not.toHaveBeenCalled();
  });

  // 열 수 없는 구매에 본문이 나가거나 열람 시각이 남으면 환불 기회가 사라진다.
  it.each([
    { situation: "결제 확인 전 구매는", purchase: purchaseRecord({ paymentConfirmedAt: null }) },
    { situation: "환불된 구매는", purchase: purchaseRecord({ refundedAt: REFUNDED_AT }) },
  ])("$situation not_openable 을 돌려주고 본문을 읽지 않으며 열람 시각을 남기지 않는다", async ({ purchase }) => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchase]);
    const readSections = vi.spyOn(content, "loadReportSections");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "not_openable" });
    expect(readSections).not.toHaveBeenCalled();
    expect(store.snapshot(PURCHASE_ID)?.openedAt).toBeNull();
  });
});

describe("리포트 존재 확인", () => {
  // 같은 구매에 리포트가 있으면 위 "열 수 있는 구매" 시험처럼 열린다. 리포트 유무만 다르다.
  // 리포트가 없는데 열람 시각을 저장하면 구매자는 볼 본문 없이 환불 기회만 잃는다.
  it("리포트가 없는 구매를 열면 not_found 를 돌려주고 열람 시각을 저장하지 않는다", async () => {
    source.report = null;
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const markOpened = vi.spyOn(store, "markOpened");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "not_found" });
    expect(markOpened).not.toHaveBeenCalled();
    expect(store.snapshot(PURCHASE_ID)?.openedAt).toBeNull();
  });

  // 리포트 없음만 not_found 다. 원천을 읽다 난 다른 오류까지 not_found 로 답하면 서버 장애가 없는 리포트로 보인다.
  it("리포트 읽기가 리포트 없음 외의 이유로 실패하면 store_failed 를 돌려주고 열람 시각을 저장하지 않는다", async () => {
    vi.spyOn(content, "loadReportOutline").mockRejectedValueOnce(new Error("리포트 읽기 실패를 흉내 낸 오류"));
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const markOpened = vi.spyOn(store, "markOpened");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "store_failed" });
    expect(markOpened).not.toHaveBeenCalled();
    expect(store.snapshot(PURCHASE_ID)?.openedAt).toBeNull();
  });
});

describe("열람 시각 저장 실패", () => {
  // 저장이 실패했는데 본문을 읽어 돌려주면 열람 시각이 없는 채로 본문이 나가 환불 판정과 어긋난다.
  it("열람 시각 저장이 실패하면 store_failed 를 돌려주고 본문을 읽지 않으며 열람 시각을 남기지 않는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    store.failNext("markOpened");
    const readSections = vi.spyOn(content, "loadReportSections");

    const result = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code: "store_failed" });
    expect(readSections).not.toHaveBeenCalled();
    expect(store.snapshot(PURCHASE_ID)?.openedAt).toBeNull();
  });
});

describe("본문 읽기 실패", () => {
  // 열람 시각을 저장한 뒤 본문 읽기가 던지면 열람 시각은 남는다. 구매자가 다시 누르면 같은 본문을 받아야 한다.
  it("본문 읽기가 실패하면 store_failed 를 돌려주고 열람 시각이 남아 다시 열면 같은 섹션을 받는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    vi.spyOn(content, "loadReportSections").mockRejectedValueOnce(new Error("본문 읽기 실패를 흉내 낸 오류"));

    const failed = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });
    const openedAtAfterFailure = store.snapshot(PURCHASE_ID)?.openedAt;
    const retried = await openReport(INPUT, openRequest(), { store, clock: systemClock, access });

    expect(failed).toStrictEqual({ status: "error", code: "store_failed" });
    expect(openedAtAfterFailure).toBeInstanceOf(Date);
    expect(retried).toStrictEqual({ status: "opened", sections: SECTIONS, paidItems: null });
  });
});

describe("열어보기 요청의 locale 읽기", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    { situation: "en 이 켜져 있으면 en 문자열은", launch: "on", value: "en", expected: "en" },
    { situation: "en 이 꺼져 있으면 en 문자열도", launch: "off", value: "en", expected: "ko" },
    { situation: "지원하지 않는 문자열은", launch: "on", value: "xx", expected: "ko" },
    { situation: "숫자는", launch: "on", value: 7, expected: "ko" },
    { situation: "값이 없으면", launch: "on", value: undefined, expected: "ko" },
  ])("$situation $expected 로 읽는다", ({ launch, value, expected }) => {
    vi.stubEnv("GLOBAL_LAUNCH", launch);
    vi.stubEnv("ENABLED_LOCALES", "ko");

    expect(openLocaleOf(value)).toBe(expected);
  });

  it("입력 locale 이 en 이면 존재 확인·본문·궁합 유료 항목 읽기가 모두 en 을 받는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([matchPurchase()]);
    const readOutline = vi.spyOn(content, "loadReportOutline");
    const readSections = vi.spyOn(content, "loadReportSections");
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    await openReport({ ...MATCH_INPUT, locale: "en" }, openRequest(), { store, clock: systemClock, access });

    expect(readOutline).toHaveBeenCalledWith(MATCH_INPUT.product, MATCH_INPUT.subjectId, "en");
    expect(readSections).toHaveBeenCalledWith(MATCH_INPUT.product, MATCH_INPUT.subjectId, "en");
    expect(readItems).toHaveBeenCalledWith(MATCH_INPUT.subjectId, "en");
  });

  // 위 시험과 짝이다. 입력에 locale 이 없으면 세 읽기에 locale 을 넘기지 않아 읽기 함수가 ko 로 읽는다.
  it("입력에 locale 이 없으면 세 읽기에 locale 을 넘기지 않는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([matchPurchase()]);
    const readOutline = vi.spyOn(content, "loadReportOutline");
    const readSections = vi.spyOn(content, "loadReportSections");
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    await openReport(MATCH_INPUT, openRequest(), { store, clock: systemClock, access });

    expect(readOutline).toHaveBeenCalledWith(MATCH_INPUT.product, MATCH_INPUT.subjectId, undefined);
    expect(readSections).toHaveBeenCalledWith(MATCH_INPUT.product, MATCH_INPUT.subjectId, undefined);
    expect(readItems).toHaveBeenCalledWith(MATCH_INPUT.subjectId);
  });
});

describe("열어보기의 궁합 유료 항목", () => {
  // 아래 시험의 "읽지 않는다" 단언은 이 시험이 양성 대조다. 같은 궁합 구매가 열리면 항목을 한 번 읽는다.
  it("궁합 구매를 열면 본문 섹션과 궁합 유료 항목을 함께 돌려주고 그 궁합 id 로 한 번 읽는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([matchPurchase()]);
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const result = await openReport(MATCH_INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "opened", sections: SECTIONS, paidItems: MATCH_ITEMS });
    expect(readItems).toHaveBeenCalledTimes(1);
    expect(readItems).toHaveBeenCalledWith(MATCH_INPUT.subjectId);
  });

  // 항목 읽기는 열람 시각 저장 뒤에만 있다. 앞 단계에서 끝나야 할 요청에서 항목을 읽으면 열기 전에 항목이 나갈 수 있다.
  it.each([
    { situation: "접근이 막힌 궁합 구매는", canView: false, failMarkOpened: false, code: "forbidden" },
    { situation: "열람 시각 저장이 실패한 궁합 구매는", canView: true, failMarkOpened: true, code: "store_failed" },
  ])("$situation $code 로 끝나고 paidItems 칸 없이 궁합 유료 항목을 읽지 않는다", async ({ canView, failMarkOpened, code }) => {
    const access = accessFake(async () => canView);
    const store = createMemoryPurchaseStore([matchPurchase()]);
    if (failMarkOpened) store.failNext("markOpened");
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const result = await openReport(MATCH_INPUT, openRequest(), { store, clock: systemClock, access });

    expect(result).toStrictEqual({ status: "error", code });
    expect(readItems).not.toHaveBeenCalled();
  });

  // 열람 시각을 저장한 뒤 항목 읽기가 던지면 열람 시각은 남는다. 구매자가 다시 누르면 본문과 항목을 둘 다 받아야 한다.
  it("궁합 유료 항목 읽기가 실패하면 store_failed 를 돌려주고 열람 시각이 남아 다시 열면 본문과 항목을 받는다", async () => {
    const access = accessFake(async () => true);
    const store = createMemoryPurchaseStore([matchPurchase()]);
    vi.spyOn(content, "loadMatchPaidItems")
      .mockRejectedValueOnce(new Error("궁합 유료 항목 읽기 실패를 흉내 낸 오류"))
      .mockResolvedValue(MATCH_ITEMS);

    const failed = await openReport(MATCH_INPUT, openRequest(), { store, clock: systemClock, access });
    const openedAtAfterFailure = store.snapshot(PURCHASE_ID)?.openedAt;
    const retried = await openReport(MATCH_INPUT, openRequest(), { store, clock: systemClock, access });

    expect(failed).toStrictEqual({ status: "error", code: "store_failed" });
    expect(openedAtAfterFailure).toBeInstanceOf(Date);
    expect(retried).toStrictEqual({ status: "opened", sections: SECTIONS, paidItems: MATCH_ITEMS });
  });
});

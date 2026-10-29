import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { CLAIMED_AT, FIRST_OPEN_AT, REFUNDED_AT, purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import * as content from "../report-content";
import type { MatchPaidItems, ReportContent } from "../report-content";
import { getReportView, viewKindOf } from "../report-view";

// 리포트 원천은 이 홀더가 든 리포트를 그대로 돌려준다. 비워 두면 원천에 리포트가 없는 상태다.
// error 를 채우면 원천 읽기가 그 오류로 실패한다.
const source = vi.hoisted(() => ({ report: null as ReportContent | null, error: null as Error | null }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", () => ({
  getReportContentSource: () => ({
    report: async () => {
      if (source.error !== null) throw source.error;
      return source.report;
    },
  }),
}));
// 이 시험은 저장소를 deps 로 넘기므로 getPurchaseStore 가 불리면 안 된다.
// 모듈 대체는 purchase-store 가 끌어오는 D1 바인딩 모듈을 불러오지 않으려는 것이다.
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => {
    throw new Error("deps 로 저장소를 넘긴 시험에서 getPurchaseStore 가 불렸다");
  },
}));

const FIRST_BODY = "첫 구간 본문에만 들어 있는 문장이다.";
const SECOND_BODY = "둘째 구간 본문에만 들어 있는 문장이다.";

function reportWithBodies(): ReportContent {
  return {
    title: "열 해 구간 리포트",
    sections: [
      { title: "0~9세", body: FIRST_BODY },
      { title: "10~19세", body: SECOND_BODY },
    ],
  };
}

const MATCH_SUBJECT = "match-1";
const MATCH_ITEMS: MatchPaidItems = {
  score: 66,
  cards: [
    { kind: "strength", text: "서로의 속도를 기다려 줍니다" },
    { kind: "friction", text: "쉬는 방식이 달라 부딪힙니다" },
  ],
  advice: "먼저 말을 꺼내 보세요\n답을 서두르지 마세요",
};

function matchPurchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return purchaseRecord({ product: "match-deep", subjectId: MATCH_SUBJECT, ...overrides });
}

// 엑심베이 결제가 금액 대조에서 어긋나 결제 확인 전으로 남은 구매다.
function unconfirmedRecord(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return purchaseRecord({
    payChannel: "eximbay",
    currency: "USD",
    paymentConfirmedAt: null,
    settleFailure: "amount_mismatch",
    ...overrides,
  });
}

afterEach(() => {
  source.report = null;
  source.error = null;
  vi.restoreAllMocks();
});

describe("리포트 영역의 갈래 판정", () => {
  // 배포 전에 환불된 구매가 채우기로 열람 시각을 받은 행과, 환불 처리 중에 열람 시각까지 가진 행은 정상 경로에서는 안 생긴다.
  // 그래도 열람 시각이 환불 표시보다 앞서면 환불된 구매에 본문이 나가거나 보이는 쪽과 누르는 쪽의 답이 갈린다.
  it.each([
    { situation: "구매 기록이 없으면", purchase: null, kind: "unchanged" },
    {
      situation: "환불된 구매가 열람 시각도 가지고 있으면",
      purchase: purchaseRecord({ refundedAt: REFUNDED_AT, openedAt: FIRST_OPEN_AT }),
      kind: "unchanged",
    },
    { situation: "결제가 확인되고 아무 시각도 없으면", purchase: purchaseRecord(), kind: "pre_open" },
    {
      situation: "환불 처리 중인 구매가 열람 시각도 가지고 있으면",
      purchase: purchaseRecord({ refundClaimedAt: CLAIMED_AT, openedAt: FIRST_OPEN_AT }),
      kind: "pre_open",
    },
    { situation: "열람 시각만 있으면", purchase: purchaseRecord({ openedAt: FIRST_OPEN_AT }), kind: "opened" },
    {
      situation: "결제 확인 전 엑심베이 구매에 결제 미확인 기록이 있으면",
      purchase: unconfirmedRecord(),
      kind: "unconfirmed",
    },
    {
      situation: "결제 확인 전 엑심베이 구매에 결제 미확인 기록이 없으면",
      purchase: unconfirmedRecord({ settleFailure: null }),
      kind: "unchanged",
    },
    {
      situation: "결제 미확인 기록이 있어도 국내 채널 구매면",
      purchase: unconfirmedRecord({ payChannel: "domestic" }),
      kind: "unchanged",
    },
    {
      situation: "결제 미확인 기록이 있는 엑심베이 구매가 환불됐으면",
      purchase: unconfirmedRecord({ refundedAt: REFUNDED_AT }),
      kind: "unchanged",
    },
    {
      situation: "결제 미확인 기록이 있어도 결제 확인 시각이 있으면",
      purchase: unconfirmedRecord({ paymentConfirmedAt: CLAIMED_AT }),
      kind: "pre_open",
    },
  ] as const)("$situation 리포트 영역은 $kind 로 정해진다", ({ purchase, kind }) => {
    expect(viewKindOf(purchase)).toBe(kind);
  });
});

describe("리포트 영역 읽기", () => {
  // 본문 읽기를 부르지 않았다는 단언은 바로 아래 시험(열람 시각이 있으면 한 번 부른다)이 양성 대조다.
  it("열기 전 구매는 제목과 목차만 돌려주고 본문 읽기를 부르지 않는다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const readSections = vi.spyOn(content, "loadReportSections");

    const view = await getReportView("luck-deep", "subject-1", { store });

    expect(view).toStrictEqual({
      kind: "pre_open",
      product: "luck-deep",
      subjectId: "subject-1",
      title: "열 해 구간 리포트",
      toc: ["0~9세", "10~19세"],
    });
    expect(readSections).not.toHaveBeenCalled();
  });

  // 목차 없음과 본문 읽기 0회는 위 시험(열기 전 구매는 목차를 담고, 열람 시각이 있으면 본문을 한 번 부른다)이 양성 대조다.
  it.each(["luck-deep", "match-deep"] as const)(
    "결제 미확인 %s 구매는 제목만 돌려주고 본문과 궁합 유료 항목 읽기를 부르지 않는다",
    async (product) => {
      source.report = reportWithBodies();
      const store = createMemoryPurchaseStore([unconfirmedRecord({ product, subjectId: "subject-1" })]);
      const readSections = vi.spyOn(content, "loadReportSections");
      const readItems = vi.spyOn(content, "loadMatchPaidItems");

      const view = await getReportView(product, "subject-1", { store });

      expect(view).toStrictEqual({ kind: "unconfirmed", product, subjectId: "subject-1", title: "열 해 구간 리포트" });
      expect(readSections).not.toHaveBeenCalled();
      expect(readItems).not.toHaveBeenCalled();
    },
  );

  it("열람 시각이 있는 구매는 제목과 본문 섹션을 돌려주고 본문 읽기를 한 번 부른다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([purchaseRecord({ openedAt: FIRST_OPEN_AT })]);
    const readSections = vi.spyOn(content, "loadReportSections");

    const view = await getReportView("luck-deep", "subject-1", { store });

    expect(view).toStrictEqual({
      kind: "opened",
      product: "luck-deep",
      subjectId: "subject-1",
      title: "열 해 구간 리포트",
      sections: [
        { title: "0~9세", body: FIRST_BODY },
        { title: "10~19세", body: SECOND_BODY },
      ],
      paidItems: null,
    });
    expect(readSections).toHaveBeenCalledTimes(1);
  });

  // 결과를 지웠거나 성별이 없어 원천이 리포트를 못 만들면 빈 목차를 그리지 않고 페이지가 기존 방식대로 그리게 한다.
  // 원천에 리포트가 있을 때 갈래가 나뉘는 쪽은 위 두 시험이 양성 대조다.
  it.each([
    { state: "열기 전", purchase: purchaseRecord() },
    { state: "연 뒤", purchase: purchaseRecord({ openedAt: FIRST_OPEN_AT }) },
  ])("$state 구매의 리포트가 원천에 없으면 unchanged 를 돌려준다", async ({ purchase }) => {
    source.report = null;
    const store = createMemoryPurchaseStore([purchase]);

    const view = await getReportView("luck-deep", "subject-1", { store });

    expect(view).toStrictEqual({ kind: "unchanged" });
  });

  // 읽기가 실패했는데 unchanged 를 돌려주면 페이지가 기존 방식대로 본문을 그린다. 그래서 오류 그대로 거절돼야 한다.
  it.each([
    {
      cause: "구매 저장소 읽기가 실패하면",
      fail: (store: MemoryPurchaseStore, error: Error) => store.failNext("findBySubject", error),
    },
    {
      cause: "리포트 원천 읽기가 실패하면",
      fail: (_store: MemoryPurchaseStore, error: Error) => {
        source.error = error;
      },
    },
  ])("$cause unchanged 를 돌려주지 않고 그 오류로 거절된다", async ({ fail }) => {
    const failure = new Error("읽기 실패를 흉내 낸 오류");
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    fail(store, failure);

    await expect(getReportView("luck-deep", "subject-1", { store })).rejects.toBe(failure);
  });
});

describe("리포트 영역 읽기의 locale 전달", () => {
  // 인자를 안 넘긴 시험이 곧 ko 대조다. 같은 흐름에서 en 을 넘기면 읽기 함수가 받는 값만 달라진다.
  it.each([
    { situation: "locale 인자를 en 으로 주면 제목 읽기가 en 을 받는다", locale: "en", expected: "en" },
    { situation: "locale 인자를 빼면 제목 읽기에도 locale 을 넘기지 않는다", locale: undefined, expected: undefined },
  ] as const)("열기 전 구매는 $situation", async ({ locale, expected }) => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([purchaseRecord()]);
    const readOutline = vi.spyOn(content, "loadReportOutline");

    await getReportView("luck-deep", "subject-1", { store }, locale);

    expect(readOutline).toHaveBeenCalledWith("luck-deep", "subject-1", expected);
  });

  it("열람 시각이 있는 궁합 구매는 locale 인자 en 을 제목·본문·유료 항목 읽기에 모두 넘긴다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([matchPurchase({ openedAt: FIRST_OPEN_AT })]);
    const readOutline = vi.spyOn(content, "loadReportOutline");
    const readSections = vi.spyOn(content, "loadReportSections");
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    await getReportView("match-deep", MATCH_SUBJECT, { store }, "en");

    expect(readOutline).toHaveBeenCalledWith("match-deep", MATCH_SUBJECT, "en");
    expect(readSections).toHaveBeenCalledWith("match-deep", MATCH_SUBJECT, "en");
    expect(readItems).toHaveBeenCalledWith(MATCH_SUBJECT, "en");
  });
});

describe("리포트 영역의 궁합 유료 항목", () => {
  // 아래 두 시험의 "읽지 않는다"는 단언은 이 시험이 양성 대조다. 같은 궁합 구매에 열람 시각이 있으면 한 번 읽는다.
  it("열람 시각이 있는 궁합 구매는 궁합 유료 항목을 담아 돌려주고 그 궁합 id 로 한 번 읽는다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([matchPurchase({ openedAt: FIRST_OPEN_AT })]);
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const view = await getReportView("match-deep", MATCH_SUBJECT, { store });

    expect(view).toStrictEqual({
      kind: "opened",
      product: "match-deep",
      subjectId: MATCH_SUBJECT,
      title: "열 해 구간 리포트",
      sections: [
        { title: "0~9세", body: FIRST_BODY },
        { title: "10~19세", body: SECOND_BODY },
      ],
      paidItems: MATCH_ITEMS,
    });
    expect(readItems).toHaveBeenCalledTimes(1);
    expect(readItems).toHaveBeenCalledWith(MATCH_SUBJECT);
  });

  // 읽기가 항목을 줘도 궁합이 아닌 상품에는 싣지 않는다. 항목을 주는 대체를 걸어 두고 null 인지 본다.
  it("열람 시각이 있는 운세 구매는 paidItems 가 null 이고 궁합 유료 항목을 읽지 않는다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([purchaseRecord({ openedAt: FIRST_OPEN_AT })]);
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const view = await getReportView("luck-deep", "subject-1", { store });

    expect(view).toMatchObject({ kind: "opened", paidItems: null });
    expect(readItems).not.toHaveBeenCalled();
  });

  it("열기 전 궁합 구매는 paidItems 칸 없이 제목과 목차만 돌려주고 궁합 유료 항목을 읽지 않는다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([matchPurchase()]);
    const readItems = vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(MATCH_ITEMS);

    const view = await getReportView("match-deep", MATCH_SUBJECT, { store });

    expect(view).toStrictEqual({
      kind: "pre_open",
      product: "match-deep",
      subjectId: MATCH_SUBJECT,
      title: "열 해 구간 리포트",
      toc: ["0~9세", "10~19세"],
    });
    expect(readItems).not.toHaveBeenCalled();
  });

  // 읽기가 null 을 주면(궁합이나 결과가 없을 때) 빈 항목으로 채우지 않고 null 을 그대로 싣는다. 본문 섹션은 그대로 나간다.
  it("연 뒤 궁합 유료 항목 읽기가 null 을 주면 paidItems 가 null 인 opened 를 돌려준다", async () => {
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([matchPurchase({ openedAt: FIRST_OPEN_AT })]);
    vi.spyOn(content, "loadMatchPaidItems").mockResolvedValue(null);

    const view = await getReportView("match-deep", MATCH_SUBJECT, { store });

    expect(view).toMatchObject({ kind: "opened", paidItems: null });
  });

  // 읽기가 실패했는데 null 이나 unchanged 로 물러서면 페이지가 항목 없이 그린다. 그래서 오류 그대로 거절돼야 한다.
  it("궁합 유료 항목 읽기가 실패하면 unchanged 를 돌려주지 않고 그 오류로 거절된다", async () => {
    const failure = new Error("읽기 실패를 흉내 낸 오류");
    source.report = reportWithBodies();
    const store = createMemoryPurchaseStore([matchPurchase({ openedAt: FIRST_OPEN_AT })]);
    vi.spyOn(content, "loadMatchPaidItems").mockRejectedValue(failure);

    await expect(getReportView("match-deep", MATCH_SUBJECT, { store })).rejects.toBe(failure);
  });
});

import { describe, expect, it } from "vitest";

import { createD1PurchaseStore } from "../../apps/web/server/purchases/d1-purchase-store";
import { explainClaimMiss as tsExplainClaimMiss } from "../../apps/web/server/purchases/purchase-rules";
import { decideRefund as tsDecideRefund } from "../../apps/web/server/refund/decide-refund";
import { formatKst as tsFormatKst, parseIsoWithOffset as tsParseIsoWithOffset } from "../../apps/web/server/time";
import {
  decideRefund,
  explainClaimMiss,
  formatKst,
  hasOpenStepColumns,
  parseIsoWithOffset,
  recordFromRow,
} from "./refund-decision.mjs";

// 이 파일은 refund-decision.mjs 가 TS 정본과 같은 결과를 내는지 같은 입력 표로 견준다.
// 정본이 바뀌면 이 표가 빨개지므로 그때 .mjs 도 같이 고친다.

const HOUR_MS = 60 * 60 * 1000;
const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");

// 결제 확인 시각에서 시간과 밀리초만큼 지난 시각이다. 음수면 결제 확인 앞이다.
function confirmedPlus(hours, extraMs = 0) {
  return new Date(CONFIRMED_AT.getTime() + hours * HOUR_MS + extraMs);
}

// 결제가 확인됐고 아무 표시도 없는 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides = {}) {
  return {
    id: "p-1",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 4900,
    paymentKey: "pay-1",
    paymentConfirmedAt: CONFIRMED_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

// 두 구현의 오류 클래스가 달라 instanceof 로 견주지 못한다.
// 던졌으면 이름·코드·원문·메시지를, 던지지 않았으면 반환값을 돌려준다.
function outcomeOf(run) {
  try {
    return { returned: run() };
  } catch (caught) {
    return { thrown: { name: caught.name, code: caught.code, raw: caught.raw, message: caught.message } };
  }
}

describe("판정 사본", () => {
  // 앞 조건에 걸리면 뒤 조건은 보지 않으므로 순서가 바뀌면 같은 구매가 다른 결과를 받는다.
  // 행마다 다른 변이(순서 교체·비교 연산자·열람과 문의의 앞뒤 비교)를 잡도록 골랐다.
  const cases = [
    {
      name: "결제 확인 전이면서 환불 시각도 있는 구매",
      record: purchase({ paymentConfirmedAt: null, refundedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(1),
    },
    {
      name: "환불 시각이 있고 문의가 결제 확인보다 이른 구매",
      record: purchase({ refundedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(-1),
    },
    {
      name: "열람 시각이 있고 문의가 결제 확인보다 이른 구매",
      record: purchase({ openedAt: confirmedPlus(2) }),
      inquiryAt: confirmedPlus(-1),
    },
    {
      name: "문의가 결제 확인과 같은 시각인 구매",
      record: purchase(),
      inquiryAt: CONFIRMED_AT,
    },
    {
      name: "기간 안이고 열람 시각이 문의보다 이른 구매",
      record: purchase({ openedAt: confirmedPlus(1) }),
      inquiryAt: confirmedPlus(2),
    },
    {
      name: "기간 안이고 열람 시각이 문의보다 늦은 구매",
      record: purchase({ openedAt: confirmedPlus(3) }),
      inquiryAt: confirmedPlus(2),
    },
    {
      name: "열람 시각이 있고 문의가 168시간을 넘긴 구매",
      record: purchase({ openedAt: confirmedPlus(100) }),
      inquiryAt: confirmedPlus(169),
    },
    {
      name: "문의가 결제 확인 168시간 정각인 구매",
      record: purchase(),
      inquiryAt: confirmedPlus(168),
    },
    {
      name: "문의가 결제 확인 168시간을 1밀리초 넘긴 구매",
      record: purchase(),
      inquiryAt: confirmedPlus(168, 1),
    },
    {
      name: "처리 중 표시가 있고 금액이 9900 인 구매",
      record: purchase({ amount: 9900, refundClaimedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(2),
    },
  ];

  // TS 정본의 기간 거절에는 windowLastSecond 칸이 새로 생겼는데 .mjs 판에는 아직 없다.
  // .mjs 판에 이 칸을 더하는 일은 환불 스크립트 task(TASK-5)가 하므로 그때까지 TS 쪽 결과에서 이 칸을 빼고 견준다.
  // 기간 거절 결과에서만 뺀다. 다른 갈래에 이 칸이 새어 나오면 대조가 그대로 빨개진다.
  // TASK-5 가 .mjs 판을 고치면 아래 delete 줄을 지운다.
  it.each(cases)("$name: TS 판정과 같은 반환값이나 오류를 낸다", ({ record, inquiryAt }) => {
    const tsOutcome = outcomeOf(() => tsDecideRefund(record, inquiryAt));
    if (tsOutcome.returned?.reason === "window_expired") delete tsOutcome.returned.windowLastSecond;

    expect(outcomeOf(() => decideRefund(record, inquiryAt))).toEqual(tsOutcome);
  });
});

describe("시각 읽기 사본", () => {
  const cases = [
    { name: "오프셋이 없는 값", raw: "2026-11-02T10:00:00" },
    { name: "달력에 없는 날", raw: "2026-02-30T10:00:00+09:00" },
    { name: "24시", raw: "2026-11-02T24:00:00+09:00" },
    { name: "밀리초 세 자리가 든 값", raw: "2026-11-02T10:00:00.123+09:00" },
    { name: "Z 로 끝나는 값", raw: "2026-11-02T01:00:00Z" },
    { name: "+09:00 오프셋 값", raw: "2026-11-02T10:00:00+09:00" },
    { name: "초를 생략한 값", raw: "2026-11-02T10:00+09:00" },
    { name: "음수 오프셋 값", raw: "2026-11-02T10:00:00-05:30" },
    { name: "연이 0099 인 값", raw: "0099-01-01T00:00:00Z" },
  ];

  it.each(cases)("$name: TS 시각 읽기와 같은 시각이나 오류를 낸다", ({ raw }) => {
    expect(outcomeOf(() => parseIsoWithOffset(raw))).toEqual(outcomeOf(() => tsParseIsoWithOffset(raw)));
  });
});

describe("시각 쓰기 사본", () => {
  const cases = [
    { name: "UTC 15:00 정각", date: new Date("2026-11-01T15:00:00.000Z") },
    { name: "밀리초가 든 시각", date: new Date("2026-11-01T14:59:59.999Z") },
  ];

  it.each(cases)("$name: TS 쓰기와 같은 문자열을 낸다", ({ date }) => {
    expect(formatKst(date)).toBe(tsFormatKst(date));
  });
});

// 결제가 확인됐고 새 칸이 모두 비어 있는 D1 행에서 시작해 필요한 칸만 바꾼다.
function purchaseRow(overrides = {}) {
  return {
    id: "p-1",
    product_id: "luck-deep",
    target_id: "s-1",
    settled: 1,
    paid_at: "2026-11-02T01:00:00.000Z",
    amount: 4900,
    payment_id: "pay-1",
    opened_at: null,
    refunded_at: null,
    refund_inquiry_at: null,
    refund_claimed_at: null,
    ...overrides,
  };
}

// 0005 이관 전 D1 이 낸 행처럼 칸 이름이 아예 없는 행을 만든다.
function rowWithout(...columns) {
  const row = purchaseRow();
  for (const column of columns) delete row[column];
  return row;
}

// TS 저장소의 행 변환은 밖으로 나와 있지 않아 findById 로 부른다. 시험용 D1 은 어떤 문장이 와도 정해 둔 행 하나를 돌려준다.
function tsRecordFromRow(row) {
  const db = { prepare: () => ({ bind: () => ({ first: async () => row }) }) };
  return createD1PurchaseStore(db).findById(row.id);
}

describe("선점 실패 사유 사본", () => {
  // 앞 조건에 걸리면 뒤 조건은 보지 않으므로 순서가 바뀌면 같은 구매가 다른 사유를 받는다.
  const cases = [
    { name: "구매가 없음", record: null },
    { name: "결제 확인 전 구매", record: purchase({ paymentConfirmedAt: null }) },
    {
      name: "환불 시각·열람 시각·처리 중 표시가 모두 있는 구매",
      record: purchase({ refundedAt: confirmedPlus(5), openedAt: confirmedPlus(2), refundClaimedAt: confirmedPlus(3) }),
    },
    {
      name: "열람 시각과 처리 중 표시가 함께 있는 구매",
      record: purchase({ openedAt: confirmedPlus(2), refundClaimedAt: confirmedPlus(3) }),
    },
    { name: "처리 중 표시만 있는 구매", record: purchase({ refundClaimedAt: confirmedPlus(3) }) },
    { name: "아무 표시도 없는 구매", record: purchase() },
  ];

  it.each(cases)("$name: TS 사유와 같은 값을 낸다", ({ record }) => {
    expect(explainClaimMiss(record)).toBe(tsExplainClaimMiss(record));
  });
});

describe("D1 행 변환 사본", () => {
  const cases = [
    { name: "결제가 확인됐고 새 칸이 모두 null 인 행", row: purchaseRow() },
    { name: "settled 가 0 이고 amount·payment_id 가 null 인 행", row: purchaseRow({ settled: 0, amount: null, payment_id: null }) },
    { name: "paid_at 이 +09:00 꼴인 행", row: purchaseRow({ paid_at: "2026-11-02T10:00:00+09:00" }) },
    {
      name: "열람·환불·문의·처리 중 시각이 모두 든 행",
      row: purchaseRow({
        opened_at: "2026-11-03T01:00:00.000Z",
        refunded_at: "2026-11-04T01:00:00.000Z",
        refund_inquiry_at: "2026-11-02T05:00:00.000Z",
        refund_claimed_at: "2026-11-04T00:59:00.000Z",
      }),
    },
    { name: "새 칸 이름이 아예 없는 행", row: rowWithout("opened_at", "refund_claimed_at", "refund_inquiry_at") },
    { name: "시각 칸이 빈 문자열인 행", row: purchaseRow({ opened_at: "", refunded_at: "" }) },
  ];

  it.each(cases)("$name: TS 저장소와 같은 구매 기록을 낸다", async ({ row }) => {
    expect(recordFromRow(row)).toEqual(await tsRecordFromRow(row));
  });

  it("새 칸 셋이 모두 있으면 값이 null 이어도 0005 이관을 적용한 행으로 본다", () => {
    expect(hasOpenStepColumns(purchaseRow())).toBe(true);
  });

  it("새 칸 셋 중 하나라도 이름이 없으면 0005 이관 전 행으로 본다", () => {
    for (const column of ["opened_at", "refund_claimed_at", "refund_inquiry_at"]) {
      expect(hasOpenStepColumns(rowWithout(column)), column).toBe(false);
    }
  });
});

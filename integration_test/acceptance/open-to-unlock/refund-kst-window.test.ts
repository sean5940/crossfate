// @vitest-environment node
/**
 * 환불 기간이 결제 확인 시각의 한국 날짜 단위로 계산되고 실행 환경의 시간대를 읽지 않는지 확인한다.
 * 같은 구매 둘을 UTC·서울·로스앤젤레스 시간대에서 차례로 환불 실행에 넣는다. 시간대마다 관측을 모아 서로 견준다.
 * 시간대를 바꿀 때마다 저장소와 결제 취소 대역을 새로 만들어 앞 시간대의 기록이 다음 시간대에 남지 않게 한다.
 * 파일 머리의 TZ 는 UTC 로 두고 시간대 전환은 withTimeZone 안에서만 한다. 시험은 순차로 돈다.
 */

import { expect, it } from "vitest";

import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { refundWindowEndsAt } from "@/server/refund/decide-refund";
import { formatRefundOutcome } from "@/server/refund/run-refund";

import { found, peek, snap } from "./support/assert-helpers";
import { decisionOf, okValue, refundWorld } from "./support/refund-harness";
import { makePurchaseRecord } from "./support/purchase-rows";
import { withTimeZone } from "./support/timezone";

process.env.TZ = "UTC";

// X 는 한국 시각으로 2026-10-02 00:30:00 에 결제를 확인했다. UTC 로는 아직 10월 1일이다.
const PAID_X = new Date("2026-10-01T15:30:00Z");
// Y 는 한국 시각으로 2026-10-01 23:30:00 에 결제를 확인했다. X 보다 한 시간 앞이지만 한국 날짜가 하루 이르다.
const PAID_Y = new Date("2026-10-01T14:30:00Z");
// 한국 시각 자정 정각과 그 1밀리초 앞이다. 날짜가 바뀌는 경계에서 어느 날로 세는지 본다.
const PAID_AT_KST_MIDNIGHT = new Date("2026-10-01T15:00:00Z");
const PAID_JUST_BEFORE_KST_MIDNIGHT = new Date("2026-10-01T14:59:59.999Z");

const INQUIRY_AT = new Date("2026-10-09T12:00:00+09:00");
const NOW = new Date("2026-10-10T10:00:00+09:00");

interface Observation {
  xOutcome: string;
  xCancelAmounts: number[];
  yOutcome: string;
  yReason: string | null;
  yCancelCount: number;
  yRecordBefore: PurchaseRecord;
  yRecordAfter: PurchaseRecord;
  yOutput: string;
  windowEnds: { x: string; y: string; atKstMidnight: string; justBeforeKstMidnight: string };
}

const EXPECTED_WINDOW_ENDS: Observation["windowEnds"] = {
  x: "2026-10-09T15:00:00.000Z",
  y: "2026-10-08T15:00:00.000Z",
  atKstMidnight: "2026-10-09T15:00:00.000Z",
  justBeforeKstMidnight: "2026-10-08T15:00:00.000Z",
};

/** 지금 적용된 시간대에서 X·Y 를 환불 실행에 넣고 관측을 모은다. 던짐은 assertion 실패로 바꿔 끝낸다. */
async function observeInCurrentZone(): Promise<Observation> {
  const x = makePurchaseRecord({ id: "purchase-x", paymentKey: "payment-x", amount: 9900, paymentConfirmedAt: PAID_X });
  const y = makePurchaseRecord({ id: "purchase-y", paymentKey: "payment-y", amount: 9900, paymentConfirmedAt: PAID_Y });
  const worldX = refundWorld(x);
  const worldY = refundWorld(y);
  const yRecordBefore = found(peek(worldY.store, y.id), "실행 전 구매 Y 의 기록");

  const xResult = okValue(await worldX.run(INQUIRY_AT, NOW), "구매 X 의 runRefund");
  const yResult = okValue(await worldY.run(INQUIRY_AT, NOW), "구매 Y 의 runRefund");

  return {
    xOutcome: xResult.outcome,
    xCancelAmounts: worldX.calls.map((call) => call.amount),
    yOutcome: yResult.outcome,
    yReason: decisionOf(yResult)?.reason ?? null,
    yCancelCount: worldY.calls.length,
    yRecordBefore,
    yRecordAfter: structuredClone(snap(worldY.store, y.id)),
    yOutput: formatRefundOutcome(yResult).join("\n"),
    windowEnds: {
      x: refundWindowEndsAt(PAID_X).toISOString(),
      y: refundWindowEndsAt(PAID_Y).toISOString(),
      atKstMidnight: refundWindowEndsAt(PAID_AT_KST_MIDNIGHT).toISOString(),
      justBeforeKstMidnight: refundWindowEndsAt(PAID_JUST_BEFORE_KST_MIDNIGHT).toISOString(),
    },
  };
}

it("TC-open-to-unlock-044 환불 기간은 결제 확인 시각의 KST 날짜로 세고 실행 환경 시간대와 상관없다", async () => {
  const utc = await withTimeZone("UTC", observeInCurrentZone);
  const seoul = await withTimeZone("Asia/Seoul", observeInCurrentZone);
  const losAngeles = await withTimeZone("America/Los_Angeles", observeInCurrentZone);

  for (const [zone, observed] of [
    ["UTC", utc],
    ["Asia/Seoul", seoul],
    ["America/Los_Angeles", losAngeles],
  ] as const) {
    expect(observed.xOutcome, `${zone}: 한국 날짜로 10월 2일에 결제한 X 는 10월 9일 문의가 기간 안이라 환불된다`).toBe("refunded");
    expect(observed.xCancelAmounts, `${zone}: X 의 결제 취소는 전액 9900원으로 한 번 요청된다`).toEqual([9900]);
    expect(observed.yOutcome, `${zone}: 한국 날짜로 10월 1일에 결제한 Y 는 10월 9일 문의가 기간 밖이라 거절된다`).toBe("rejected");
    expect(observed.yReason, `${zone}: Y 의 거절 사유는 기간 지남이다`).toBe("window_expired");
    expect(observed.yCancelCount, `${zone}: 거절된 Y 는 결제 취소를 요청하지 않는다`).toBe(0);
    expect(observed.yRecordAfter, `${zone}: 거절된 Y 의 기록은 실행 전과 같다`).toEqual(observed.yRecordBefore);
    expect(observed.yOutput, `${zone}: Y 의 출력에 거절 사유가 있다`).toContain("거절: 기간 지남");
    expect(observed.yOutput, `${zone}: Y 의 출력에 한국 시각 기준 마지막 시각이 있다`).toContain(
      "환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00",
    );
    expect(observed.windowEnds, `${zone}: 환불 기간 끝은 결제 확인 한국 날짜에서 8일 뒤 자정이다`).toEqual(EXPECTED_WINDOW_ENDS);
  }

  expect(seoul, "서울 시간대의 관측이 UTC 와 같다").toEqual(utc);
  expect(losAngeles, "로스앤젤레스 시간대의 관측이 UTC 와 같다").toEqual(utc);
});
